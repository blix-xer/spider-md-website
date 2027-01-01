import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";

function sessionUserId(request) {
  try {
    const token = request.cookies.get("spider_session")?.value || "";
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;
    const hex = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
    if (!hex) return null;
    const key = Buffer.from(hex, "hex");
    if (key.length !== 32 || key.toString("hex") !== hex) return null;
    const signingKey = createHmac("sha256", key).update("spider-md-session-v1").digest();
    const expected = createHmac("sha256", signingKey).update(payload).digest("base64url");
    const a = Buffer.from(signature), b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.sub || data.exp <= Math.floor(Date.now() / 1000)) return null;
    return String(data.sub);
  } catch { return null; }
}

function normalizeGistRawUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;

    const parts = url.pathname.split("/").filter(Boolean);
    if (url.hostname === "gist.github.com") {
      if (parts.length < 2 || parts.length > 4) return null;
      const [owner, id, rawMarker, ...rest] = parts;
      if (!/^[A-Za-z0-9-]+$/.test(owner) || !/^[A-Fa-f0-9]{20,40}$/.test(id)) return null;
      if (rawMarker && rawMarker !== "raw") return null;
      const filename = rest.length ? "/" + rest.map(encodeURIComponent).join("/") : "";
      return `https://gist.githubusercontent.com/${owner}/${id}/raw${filename}`;
    }

    if (url.hostname === "gist.githubusercontent.com") {
      if (parts.length < 3 || parts.length > 4 || parts[2] !== "raw") return null;
      const [owner, id, , filename] = parts;
      if (!/^[A-Za-z0-9-]+$/.test(owner) || !/^[A-Fa-f0-9]{20,40}$/.test(id)) return null;
      return `https://gist.githubusercontent.com/${owner}/${id}/raw${filename ? "/" + encodeURIComponent(filename) : ""}`;
    }
    return null;
  } catch { return null; }
}

async function context(request) {
  const userId = sessionUserId(request);
  if (!userId) return null;
  const sql = neon(process.env.DATABASE_URL);
  const users = await sql`SELECT github_user_id, github_username, github_name FROM github_connections WHERE github_user_id = ${userId} LIMIT 1`;
  if (!users.length) return null;
  const user = users[0];
  return { sql, user, isAdmin: String(user.github_username).toLowerCase() === "blix-xer" };
}

async function ensureTable(sql) {
  await sql`CREATE TABLE IF NOT EXISTS plugin_market_submissions (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    category VARCHAR(40) NOT NULL,
    description VARCHAR(500) NOT NULL,
    raw_url TEXT NOT NULL,
    github_user_id BIGINT NOT NULL,
    github_username VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
  )`;
}

export async function GET(request) {
  try {
    const sql = neon(process.env.DATABASE_URL);
    await ensureTable(sql);
    const auth = await context(request);
    if (auth?.isAdmin) {
      const rows = await sql`SELECT id, name, category, description, raw_url, github_username, created_at FROM plugin_market_submissions WHERE status = 'pending' ORDER BY created_at ASC`;
      const approved = await sql`SELECT id, name, category, description, raw_url, github_username, created_at FROM plugin_market_submissions WHERE status = 'approved' ORDER BY created_at DESC`;
      return NextResponse.json({ plugins: approved, pending: rows, isAdmin: true });
    }
    const rows = await sql`SELECT id, name, category, description, raw_url, github_username, created_at FROM plugin_market_submissions WHERE status = 'approved' ORDER BY created_at DESC`;
    return NextResponse.json({ plugins: rows, pending: [], isAdmin: false });
  } catch (error) {
    console.error("[Plugin Market] Read failed:", error?.message);
    return NextResponse.json({ error: "Marketplace is temporarily unavailable." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await context(request);
    if (!auth) return NextResponse.json({ error: "Sign in with GitHub to submit a plugin." }, { status: 401 });
    await ensureTable(auth.sql);
    const body = await request.json();
    const name = String(body.name || "").trim();
    const category = String(body.category || "MISC").trim().toUpperCase();
    const description = String(body.description || "").trim();
    const submittedUrl = String(body.rawUrl || "").trim();
    const rawUrl = normalizeGistRawUrl(submittedUrl);
    if (name.length < 2 || name.length > 80 || description.length < 8 || description.length > 500 ||
        !["AI","ANIME","AUDIO-EDIT","CONVERTER","DOWNLOAD","GREETINGS","GROUP","MANAGE","MISC","NEWS","PRIVACY","SEARCH","SERVER","STALK","SUPPORT","TOOLS","WHATSAPP","GENERAL","OWNER"].includes(category) ||
        !rawUrl) {
      return NextResponse.json({ error: "Enter a valid GitHub Gist URL and complete all fields." }, { status: 400 });
    }
    const rows = await auth.sql`INSERT INTO plugin_market_submissions (name, category, description, raw_url, github_user_id, github_username) VALUES (${name}, ${category}, ${description}, ${rawUrl}, ${auth.user.github_user_id}, ${auth.user.github_username}) RETURNING id`;
    return NextResponse.json({ success: true, id: rows[0].id, message: "Submitted for creator review." });
  } catch (error) {
    console.error("[Plugin Market] Submission failed:", error?.message);
    return NextResponse.json({ error: "Unable to submit this plugin right now." }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const auth = await context(request);
    if (!auth?.isAdmin) return NextResponse.json({ error: "Creator access required." }, { status: 403 });
    await ensureTable(auth.sql);
    const body = await request.json();
    const id = Number(body.id);
    const status = body.decision === "approve" ? "approved" : body.decision === "decline" ? "declined" : "";
    if (!Number.isSafeInteger(id) || id < 1 || !status) return NextResponse.json({ error: "Invalid review request." }, { status: 400 });
    const rows = await auth.sql`UPDATE plugin_market_submissions SET status = ${status}, reviewed_at = NOW() WHERE id = ${id} AND status = 'pending' RETURNING id`;
    if (!rows.length) return NextResponse.json({ error: "Request not found or already reviewed." }, { status: 404 });
    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error("[Plugin Market] Review failed:", error?.message);
    return NextResponse.json({ error: "Unable to update this request." }, { status: 500 });
  }
}
