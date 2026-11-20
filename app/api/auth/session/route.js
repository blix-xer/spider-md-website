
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
  let stage = "read_cookie";

  try {
    const token = request.cookies.get("spider_session")?.value;
    const keyHex = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
    const databaseUrl = process.env.DATABASE_URL;

    if (!token) {
      stage = "missing_session_cookie";
      throw new Error(stage);
    }

    if (!keyHex || !databaseUrl) {
      stage = "missing_environment";
      throw new Error(stage);
    }

    stage = "validate_encryption_key";

    const key = Buffer.from(keyHex, "hex");

    if (key.length !== 32 || key.toString("hex") !== keyHex) {
      throw new Error("invalid_encryption_key");
    }

    stage = "verify_session_signature";

    const session = verifySession(token, key);

    if (!session) {
      throw new Error("invalid_or_expired_session");
    }

    stage = "check_neon_user";

    const sql = neon(databaseUrl);

    const users = await sql`
      SELECT github_user_id, github_username, github_name
      FROM github_connections
      WHERE github_user_id = ${session.sub}
      LIMIT 1
    `;

    if (!users.length) {
      throw new Error("github_user_not_found");
    }

    console.log("[SPIDER Session] Authentication successful.");

    return NextResponse.json({
      authenticated: true,
      user: {
        id: String(users[0].github_user_id),
        username: users[0].github_username,
        name: users[0].github_name,
      },
    });
  } catch (error) {
    console.error("[SPIDER Session] Authentication failed:", {
      stage,
      error: error?.message || "unknown_error",
      code: error?.code || "NO_CODE",
    });

    return NextResponse.json(
      {
        authenticated: false,
        diagnostic: stage,
      },
      { status: 401 }
    );
  }
}
