
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";

export const runtime = "nodejs";

export async function GET() {
  const clientId = process.env.GITHUB_CLIENT_ID;

  if (!clientId) {
    return NextResponse.json(
      { error: "GitHub OAuth is not configured." },
      { status: 500 }
    );
  }

  const state = randomBytes(32).toString("hex");

  const githubUrl = new URL(
    "https://github.com/login/oauth/authorize"
  );

  githubUrl.searchParams.set("client_id", clientId);
  githubUrl.searchParams.set(
    "redirect_uri",
    "https://spider-md-website.vercel.app/api/auth/github/callback"
  );
  githubUrl.searchParams.set("scope", "repo");
  githubUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(githubUrl);

  response.cookies.set("github_oauth_state", state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return response;
}
