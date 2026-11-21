
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db.js";

function verifySessionToken(token) {
    if (typeof token !== "string") return null;

    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [payload, signature] = parts;

    try {
        const keyHex = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;

        if (!/^[a-fA-F0-9]{64}$/.test(keyHex || "")) {
            return null;
        }

        const key = Buffer.from(keyHex, "hex");

        const signingKey = crypto
            .createHmac("sha256", key)
            .update("spider-md-session-v1")
            .digest();

        const expected = crypto
            .createHmac("sha256", signingKey)
            .update(payload)
            .digest();

        const supplied = Buffer.from(signature, "base64url");

        if (
            supplied.length !== expected.length ||
            !crypto.timingSafeEqual(supplied, expected)
        ) {
            return null;
        }

        const data = JSON.parse(
            Buffer.from(payload, "base64url").toString("utf8")
        );

        if (
            !/^[1-9]\d*$/.test(String(data.sub || "")) ||
            !Number.isInteger(data.exp) ||
            data.exp <= Math.floor(Date.now() / 1000)
        ) {
            return null;
        }

        return { githubUserId: String(data.sub) };
    } catch {
        return null;
    }
}

export async function getWebsiteUser() {
    const cookieStore = await cookies();
    const token = cookieStore.get("spider_session")?.value;

    const session = verifySessionToken(token);

    if (!session) return null;

    const users = await sql`
        SELECT github_user_id, github_username, github_name
        FROM github_connections
        WHERE github_user_id = ${session.githubUserId}
        LIMIT 1
    `;

    if (!users.length) return null;

    return {
        id: String(users[0].github_user_id),
        username: users[0].github_username,
        name: users[0].github_name
    };
}
