
import { NextResponse } from "next/server";
import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  timingSafeEqual,
  randomBytes,
} from "crypto";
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

    const actual = Buffer.from(signature);
    const wanted = Buffer.from(expected);

    if (
      actual.length !== wanted.length ||
      !timingSafeEqual(actual, wanted)
    ) return null;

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

function encryptToken(token, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);

  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);

  return [
    iv.toString("hex"),
    cipher.getAuthTag().toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
}

function decryptToken(value, key) {
  const parts = value.split(":");
  if (parts.length !== 3) throw new Error("Invalid token");

  const [ivHex, tagHex, encryptedHex] = parts;

  const iv = Buffer.from(ivHex, "hex");
  const tag = Buffer.from(tagHex, "hex");
  const encrypted = Buffer.from(encryptedHex, "hex");

  if (iv.length !== 12 || tag.length !== 16) {
    throw new Error("Invalid encrypted token");
  }

  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);

  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]).toString("utf8");
}

export async function POST(request) {
  const origin = request.headers.get("origin");

  if (origin !== "https://spider-md-website.vercel.app") {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 }
    );
  }

  const token = request.cookies.get("spider_session")?.value;
  const keyHex = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
  const databaseUrl = process.env.DATABASE_URL;
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!token || !keyHex || !databaseUrl || !clientId || !clientSecret) {
    return NextResponse.json(
      { error: "Authentication or configuration missing." },
      { status: 401 }
    );
  }

  try {
    const key = Buffer.from(keyHex, "hex");

    if (key.length !== 32 || key.toString("hex") !== keyHex) {
      throw new Error("Invalid encryption configuration");
    }

    const session = verifySession(token, key);

    if (!session) {
      return NextResponse.json(
        { error: "Please sign in again." },
        { status: 401 }
      );
    }

    const sql = neon(databaseUrl);

    const rows = await sql`
      SELECT encrypted_refresh_token
      FROM github_connections
      WHERE github_user_id = ${session.sub}
      LIMIT 1
    `;

    if (!rows.length || !rows[0].encrypted_refresh_token) {
      return NextResponse.json(
        { error: "Reconnect your GitHub account." },
        { status: 401 }
      );
    }

    const refreshToken = decryptToken(
      rows[0].encrypted_refresh_token,
      key
    );

    const githubResponse = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: "refresh_token",
          refresh_token: refreshToken,
        }),
        cache: "no-store",
      }
    );

    if (!githubResponse.ok) {
      throw new Error("GitHub token refresh failed");
    }

    const data = await githubResponse.json();

    if (!data.access_token || !data.refresh_token) {
      return NextResponse.json(
        { error: "Reconnect your GitHub account." },
        { status: 401 }
      );
    }

    const accessExpiry = new Date(
      Date.now() + Number(data.expires_in) * 1000
    );

    const refreshExpiry = new Date(
      Date.now() +
        Number(data.refresh_token_expires_in) * 1000
    );

    await sql`
      UPDATE github_connections
      SET
        encrypted_access_token = ${encryptToken(data.access_token, key)},
        encrypted_refresh_token = ${encryptToken(data.refresh_token, key)},
        access_token_expires_at = ${accessExpiry},
        refresh_token_expires_at = ${refreshExpiry},
        updated_at = NOW()
      WHERE github_user_id = ${session.sub}
    `;

    return NextResponse.json({
      success: true,
      message: "GitHub connection refreshed.",
      expiresAt: accessExpiry.toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Refresh failed. Please reconnect GitHub." },
      { status: 401 }
    );
  }
}
