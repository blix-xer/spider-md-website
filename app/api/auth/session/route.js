
import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";

function verifySession(token, key) {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [payload, signature] = parts;

    const signingKey = createHmac("sha256", key)
      .update("spider-md-session-v1")
      .digest();

    const expected = createHmac("sha256", signingKey)
      .update(payload)
      .digest("base64url");

    const actualBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    if (
      actualBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(actualBuffer, expectedBuffer)
    ) {
      return null;
    }

    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    if (!data.sub || data.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

export async function GET(request) {
  const token = request.cookies.get("spider_session")?.value;
  const keyHex = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
  const databaseUrl = process.env.DATABASE_URL;

  if (!token || !keyHex || !databaseUrl) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401 }
    );
  }

  try {
    const key = Buffer.from(keyHex, "hex");

    if (key.length !== 32 || key.toString("hex") !== keyHex) {
      throw new Error("Invalid session configuration");
    }

    const session = verifySession(token, key);

    if (!session) {
      throw new Error("Invalid session");
    }

    const sql = neon(databaseUrl);

    const users = await sql`
      SELECT github_user_id, github_username, github_name
      FROM github_connections
      WHERE github_user_id = ${session.sub}
      LIMIT 1
    `;

    if (!users.length) {
      throw new Error("GitHub connection not found");
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: String(users[0].github_user_id),
        username: users[0].github_username,
        name: users[0].github_name,
      },
    });
  } catch {
    const response = NextResponse.json(
      { authenticated: false },
      { status: 401 }
    );

    response.cookies.set("spider_session", "", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return response;
  }
}
