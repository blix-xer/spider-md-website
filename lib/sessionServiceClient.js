
import { createUserAssertion } from "./sessionServiceAuth.js";

function getConfig() {
    const baseUrl = process.env.SESSION_SERVICE_URL;
    const serviceApiKey = process.env.SERVICE_API_KEY;

    if (!baseUrl || !serviceApiKey) {
        throw new Error("Session Service configuration is missing.");
    }

    const parsedUrl = new URL(baseUrl);

    if (parsedUrl.protocol !== "https:") {
        throw new Error("Session Service must use HTTPS.");
    }

    return {
        baseUrl: parsedUrl.origin,
        serviceApiKey
    };
}

export async function callSessionService(
    githubUserId,
    endpoint,
    options = {}
) {
    if (
        typeof endpoint !== "string" ||
        !endpoint.startsWith("/api/") ||
        endpoint.includes("..")
    ) {
        throw new Error("Invalid Session Service endpoint.");
    }

    const { baseUrl, serviceApiKey } = getConfig();
    const assertion = createUserAssertion(githubUserId);

    const response = await fetch(`${baseUrl}${endpoint}`, {
        method: options.method || "GET",
        headers: {
            "Content-Type": "application/json",
            "x-service-api-key": serviceApiKey,
            "x-user-assertion": assertion
        },
        ...(options.body !== undefined
            ? { body: JSON.stringify(options.body) }
            : {}),
        cache: "no-store",
        signal: AbortSignal.timeout(15000)
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            result?.error || "Session Service request failed."
        );
    }

    return result;
}
