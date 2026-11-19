
import { NextResponse } from "next/server";
import {
  createCipheriv,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "crypto";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";

const APP_URL = "https://spider-md-website.vercel.app";

function encryptToken(token, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    tag.toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
}

function createSession(userId, key) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: String(userId),
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
    })
  ).toString("base64url");

  const signingKey = createHmac("sha256", key)
    .update("spider-md-session-v1")
    .digest();

  const signature = createHmac("sha256", signingKey)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

function redirectToError() {
  return NextResponse.redirect(
    new URL("/deploy/render?github=error", APP_URL)
  );
}

export async function GET(request) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const returnedState = params.get("state");
  const savedState =
    request.cookies.get("github_oauth_state")?.value;

  const response = NextResponse.redirect(
    new URL("/deploy/render?github=connected", APP_URL)
  );

  response.cookies.delete("github_oauth_state");

  if (
    !code ||
    !returnedState ||
    !savedState ||
    returnedState.length !== savedState.length ||
    !timingSafeEqual(
      Buffer.from(returnedState),
      Buffer.from(savedState)
    )
  ) {
    return redirectToError();
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const databaseUrl = process.env.DATABASE_URL;
  const keyHex = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;

  if (!clientId || !clientSecret || !databaseUrl || !keyHex) {
    return redirectToError();
  }

  try {
    const key = Buffer.from(keyHex, "hex");

    if (key.length !== 32 || key.toString("hex") !== keyHex) {
      return redirectToError();
    }

    const tokenResponse = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri:
            `${APP_URL}/api/auth/github/callback`,
        }),
        cache: "no-store",
      }
    );

    if (!tokenResponse.ok) {
      return redirectToError();
    }

    const tokenData = await tokenResponse.json();

    if (!tokenData.access_token) {
      return redirectToError();
    }

    const userResponse = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      cache: "no-store",
    });

    if (!userResponse.ok) {
      return redirectToError();
    }

    const user = await userResponse.json();

    if (!user.id || !user.login) {
      return redirectToError();
    }

    const sql = neon(databaseUrl);

    const accessExpiry = tokenData.expires_in
      ? new Date(Date.now() + Number(tokenData.expires_in) * 1000)
      : null;

    const refreshExpiry = tokenData.refresh_token_expires_in
      ? new Date(
          Date.now() +
            Number(tokenData.refresh_token_expires_in) * 1000
        )
      : null;

    const scopes = tokenData.scope
      ? tokenData.scope.split(",").filter(Boolean)
      : [];

    await sql`
      INSERT INTO github_connections (
        github_user_id,
        github_username,
        github_name,
        encrypted_access_token,
        encrypted_refresh_token,
        access_token_expires_at,
        refresh_token_expires_at,
        scopes,
        updated_at
      )
      VALUES (
        ${user.id},
        ${user.login},
        ${user.name || null},
        ${encryptToken(tokenData.access_token, key)},
        ${
          tokenData.refresh_token
            ? encryptToken(tokenData.refresh_token, key)
            : null
        },
        ${accessExpiry},
        ${refreshExpiry},
        ${scopes},
        NOW()
      )
      ON CONFLICT (github_user_id)
      DO UPDATE SET
        github_username = EXCLUDED.github_username,
        github_name = EXCLUDED.github_name,
        encrypted_access_token = EXCLUDED.encrypted_access_token,
        encrypted_refresh_token = EXCLUDED.encrypted_refresh_token,
        access_token_expires_at = EXCLUDED.access_token_expires_at,
        refresh_token_expires_at = EXCLUDED.refresh_token_expires_at,
        scopes = EXCLUDED.scopes,
        updated_at = NOW()
    `;

    const session = createSession(user.id, key);

    response.cookies.set("spider_session", session, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch {
    return redirectToError();
  }
}
