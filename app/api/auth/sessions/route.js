
import { NextResponse } from "next/server";
import { getWebsiteUser } from "../../../../lib/websiteSession.js";
import { callSessionService } from "../../../../lib/sessionServiceClient.js";

export async function GET() {
    try {
        const user = await getWebsiteUser();

        if (!user) {
            return NextResponse.json(
                { error: "Authentication required." },
                { status: 401 }
            );
        }

        const result = await callSessionService(
            user.id,
            "/api/sessions"
        );

        return NextResponse.json(result, {
            headers: {
                "Cache-Control": "no-store"
            }
        });
    } catch {
        return NextResponse.json(
            { error: "Unable to retrieve WhatsApp sessions." },
            { status: 502 }
        );
    }
}
