
import crypto from "node:crypto";

const ISSUER = "spider-md-website";
const AUDIENCE = "spider-md-session-service";
const ASSERTION_LIFETIME = 5 * 60;

function getSecret() {
    const secret = process.env.SESSION_SERVICE_AUTH_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error(
            "SESSION_SERVICE_AUTH_SECRET must be at least 32 characters."
        );
    }

    return secret;
}

export function createUserAssertion(githubUserId) {
    const userId = String(githubUserId);

    if (!/^[1-9]\d*$/.test(userId)) {
        throw new Error("Invalid GitHub user ID.");
    }

    const now = Math.floor(Date.now() / 1000);

    const header = {
        alg: "HS256",
        typ: "JWT"
    };

    const payload = {
        iss: ISSUER,
        aud: AUDIENCE,
        sub: userId,
        iat: now,
        exp: now + ASSERTION_LIFETIME
    };

    const encodedHeader = Buffer
        .from(JSON.stringify(header))
        .toString("base64url");

    const encodedPayload = Buffer
        .from(JSON.stringify(payload))
        .toString("base64url");

    const signingData = `${encodedHeader}.${encodedPayload}`;

    const signature = crypto
        .createHmac("sha256", getSecret())
        .update(signingData)
        .digest("base64url");

    return `${signingData}.${signature}`;
}
