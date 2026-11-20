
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

function redirectToError(stage) {
  console.error("[SPIDER OAuth] Failed at stage:", stage);

  const response = NextResponse.redirect(
    new URL("/?github=error", APP_URL)
  );

  response.cookies.delete("github_oauth_state");

  return response;
}

async function readTokenResponse(response) {
  const body = await response.text();

  try {
    return JSON.parse(body);
  } catch {
    const params = new URLSearchParams(body);
    return Object.fromEntries(params.entries());
  }
}

export async function GET(request) {
  let stage = "validate_callback";

  try {
    const params = request.nextUrl.searchParams;
    const code = params.get("code");
    const returnedState = params.get("state");

    const savedState =
      request.cookies.get("github_oauth_state")?.value;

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
      return redirectToError(stage);
    }

    stage = "check_environment";

    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;
    const databaseUrl = process.env.DATABASE_URL;
    const keyHex = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;

    if (!clientId || !clientSecret || !databaseUrl || !keyHex) {
      return redirectToError(stage);
    }

    const key = Buffer.from(keyHex, "hex");

    if (key.length !== 32 || key.toString("hex") !== keyHex) {
      return redirectToError("invalid_encryption_key");
    }

    stage = "github_token_exchange";

    const tokenResponse = await fetch(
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
          code,
          redirect_uri: `${APP_URL}/api/auth/github/callback`,
        }),
        cache: "no-store",
      }
    );

    const tokenData = await readTokenResponse(tokenResponse);

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error("[SPIDER OAuth] GitHub token exchange rejected:", {
        httpStatus: tokenResponse.status,
        error: tokenData.error || "unrecognized_response",
        errorDescription:
          tokenData.error_description || "No description",
      });

      return redirectToError(stage);
    }

    stage = "github_profile_lookup";

    const userResponse = await fetch(
      "https://api.github.com/user",
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        cache: "no-store",
      }
    );

    if (!userResponse.ok) {
      console.error("[SPIDER OAuth] Profile lookup failed:", {
        httpStatus: userResponse.status,
      });

      return redirectToError(stage);
    }

    const user = await userResponse.json();

    if (!user.id || !user.login) {
      return redirectToError("invalid_github_profile");
    }

    stage = "neon_database_save";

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

    stage = "create_session";

    const session = createSession(user.id, key);

    // Successful login now opens the SPIDER-MD Session Studio.
    const response = NextResponse.redirect(
      new URL("/", APP_URL)
    );

    response.cookies.delete("github_oauth_state");

    response.cookies.set("spider_session", session, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    console.log("[SPIDER OAuth] GitHub connection completed.");

    return response;
  } catch (error) {
    console.error("[SPIDER OAuth] Unexpected failure:", {
      stage,
      name: error?.name || "UnknownError",
      code: error?.code || "NO_CODE",
    });

    return redirectToError(stage);
  }
}
