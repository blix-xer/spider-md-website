
import { NextResponse } from "next/server";

import { getWebsiteUser } from "../../../../lib/websiteSession.js";
import { callSessionService } from "../../../../lib/sessionServiceClient.js";

export const dynamic = "force-dynamic";

function jsonResponse(data, status = 200) {
    return NextResponse.json(data, {
        status,
        headers: {
            "Cache-Control": "no-store"
        }
    });
}

function getErrorStatus(error) {
    const status = Number(error?.status);

    if (
        Number.isInteger(status) &&
        status >= 400 &&
        status <= 599
    ) {
        return status;
    }

    return 502;
}

function getErrorMessage(error, fallback) {
    if (
        typeof error?.message === "string" &&
        error.message.trim()
    ) {
        return error.message;
    }

    return fallback;
}

export async function GET(request) {
    try {
        const user = await getWebsiteUser();

        if (!user) {
            return jsonResponse(
                { error: "Authentication required." },
                401
            );
        }

        const { searchParams } = new URL(request.url);
        const attemptId = searchParams.get("attemptId");

        let endpoint = "/api/sessions";

        if (attemptId !== null) {
            if (!/^[a-f0-9]{48}$/.test(attemptId)) {
                return jsonResponse(
                    { error: "Invalid pairing attempt ID." },
                    400
                );
            }

            endpoint =
                `/api/sessions/pair/${encodeURIComponent(attemptId)}`;
        }

        const result = await callSessionService(
            user.id,
            endpoint
        );

        return jsonResponse(result);
    } catch (error) {
        console.error(
            "[WEBSITE SESSIONS] GET failed:",
            error.message
        );

        return jsonResponse(
            {
                error: getErrorMessage(
                    error,
                    "Unable to retrieve WhatsApp sessions."
                )
            },
            getErrorStatus(error)
        );
    }
}

export async function POST(request) {
    try {
        const user = await getWebsiteUser();

        if (!user) {
            return jsonResponse(
                { error: "Authentication required." },
                401
            );
        }

        let body;

        try {
            body = await request.json();
        } catch {
            return jsonResponse(
                { error: "Invalid JSON request body." },
                400
            );
        }

        if (
            !body ||
            typeof body !== "object" ||
            Array.isArray(body)
        ) {
            return jsonResponse(
                { error: "Invalid request body." },
                400
            );
        }

        const { action } = body;

        let endpoint;
        let serviceBody;

        switch (action) {
            case "start-qr": {
                endpoint = "/api/sessions/pair/qr";
                serviceBody = {};
                break;
            }

            case "start-phone": {
                const phoneNumber = String(
                    body.phoneNumber ?? ""
                ).trim();

                if (!/^\+?[0-9\s()-]{8,22}$/.test(phoneNumber)) {
                    return jsonResponse(
                        { error: "Invalid phone number." },
                        400
                    );
                }

                endpoint = "/api/sessions/pair/phone";
                serviceBody = { phoneNumber };
                break;
            }

            case "cancel-pairing": {
                const attemptId = String(
                    body.attemptId ?? ""
                );

                if (!/^[a-f0-9]{48}$/.test(attemptId)) {
                    return jsonResponse(
                        { error: "Invalid pairing attempt ID." },
                        400
                    );
                }

                endpoint = "/api/sessions/pair/cancel";
                serviceBody = { attemptId };
                break;
            }

            case "revoke-session": {
                const sessionId = String(
                    body.sessionId ?? ""
                );

                if (!/^Blix:[a-z]{24}$/.test(sessionId)) {
                    return jsonResponse(
                        { error: "Invalid session ID." },
                        400
                    );
                }

                endpoint = "/api/sessions/revoke";
                serviceBody = { sessionId };
                break;
            }

            default:
                return jsonResponse(
                    { error: "Unsupported session action." },
                    400
                );
        }

        const result = await callSessionService(
            user.id,
            endpoint,
            {
                method: "POST",
                body: serviceBody
            }
        );

        return jsonResponse(result);
    } catch (error) {
        console.error(
            "[WEBSITE SESSIONS] POST failed:",
            error.message
        );

        return jsonResponse(
            {
                error: getErrorMessage(
                    error,
                    "Unable to process the WhatsApp session request."
                )
            },
            getErrorStatus(error)
        );
    }
}

