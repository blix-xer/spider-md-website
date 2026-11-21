
import { NextResponse } from "next/server";
import { getWebsiteUser } from "../../../../lib/websiteSession.js";
import { callSessionService } from "../../../../lib/sessionServiceClient.js";

export const dynamic = "force-dynamic";

function json(data, status = 200) {
    return NextResponse.json(data, {
        status,
        headers: {
            "Cache-Control": "no-store"
        }
    });
}

async function getAuthenticatedUser() {
    return await getWebsiteUser();
}

// Load session history or one pairing attempt's status.
export async function GET(request) {
    try {
        const user = await getAuthenticatedUser();

        if (!user) {
            return json(
                { status: false, error: "Authentication required." },
                401
            );
        }

        const { searchParams } = new URL(request.url);
        const attemptId = searchParams.get("attemptId");

        const endpoint = attemptId
            ? `/api/sessions/pair/${encodeURIComponent(attemptId)}`
            : "/api/sessions";

        const result = await callSessionService(user.id, endpoint);

        return json(result);
    } catch (error) {
        console.error("[SESSION API] GET failed:", error);

        return json(
            {
                status: false,
                error: error.message || "Unable to retrieve WhatsApp sessions."
            },
            502
        );
    }
}

// Start, cancel, or revoke a session.
export async function POST(request) {
    try {
        const user = await getAuthenticatedUser();

        if (!user) {
            return json(
                { status: false, error: "Authentication required." },
                401
            );
        }

        let body;

        try {
            body = await request.json();
        } catch {
            return json(
                { status: false, error: "Invalid request body." },
                400
            );
        }

        if (!body || typeof body.action !== "string") {
            return json(
                { status: false, error: "An action is required." },
                400
            );
        }

        let endpoint;
        let serviceBody = {};

        switch (body.action) {
            case "start-qr":
                endpoint = "/api/sessions/pair/qr";
                break;

            case "start-phone":
                if (
                    typeof body.phoneNumber !== "string" ||
                    !/^\+?[0-9\s()-]{8,22}$/.test(body.phoneNumber)
                ) {
                    return json(
                        {
                            status: false,
                            error: "Enter a valid international phone number."
                        },
                        400
                    );
                }

                endpoint = "/api/sessions/pair/phone";
                serviceBody = {
                    phoneNumber: body.phoneNumber
                };
                break;

            case "cancel-pairing":
                if (
                    typeof body.attemptId !== "string" ||
                    !/^[a-f0-9]{48}$/.test(body.attemptId)
                ) {
                    return json(
                        { status: false, error: "Invalid pairing attempt." },
                        400
                    );
                }

                endpoint = "/api/sessions/pair/cancel";
                serviceBody = {
                    attemptId: body.attemptId
                };
                break;

            case "revoke-session":
                if (
                    typeof body.sessionId !== "string" ||
                    !/^Blix:[a-z]{24}$/.test(body.sessionId)
                ) {
                    return json(
                        { status: false, error: "Invalid Session ID." },
                        400
                    );
                }

                endpoint = "/api/sessions/revoke";
                serviceBody = {
                    sessionId: body.sessionId
                };
                break;

            default:
                return json(
                    { status: false, error: "Unsupported session action." },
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

        return json(result);
    } catch (error) {
        console.error("[SESSION API] POST failed:", error);

        return json(
            {
                status: false,
                error: error.message || "Session request failed."
            },
            502
        );
    }
}
