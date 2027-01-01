import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";

function getUserId(request) {
  try {
    const token = request.cookies.get("spider_session")?.value || "";
    const [payload, signature] = token.split(".");
    const hex = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
    if (!payload || !signature || !hex) return null;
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

async function getContext(request) {
  const userId = getUserId(request);
  if (!userId || !process.env.DATABASE_URL) return null;
  const sql = neon(process.env.DATABASE_URL);
  await sql`CREATE TABLE IF NOT EXISTS developer_projects (
    id BIGSERIAL PRIMARY KEY,
    github_user_id BIGINT NOT NULL,
    name VARCHAR(80) NOT NULL,
    files JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  return { sql, userId };
}

function validateProject(body) {
  const name = String(body?.name || "").trim();
  const files = body?.files;
  if (name.length < 2 || name.length > 80 || !Array.isArray(files) || files.length < 1 || files.length > 40) return null;
  const seen = new Set();
  let total = 0;
  const safeFiles = [];
  for (const file of files) {
    if (!file || typeof file.name !== "string" || typeof file.content !== "string") return null;
    const filename = file.name.trim();
    if (!filename || filename.length > 120 || filename.startsWith("/") || filename.includes("..") || /[\\\\]/.test(filename) || !/^[A-Za-z0-9._/-]+$/.test(filename)) return null;
    if (seen.has(filename)) return null;
    seen.add(filename);
    total += file.content.length;
    if (file.content.length > 50000 || total > 250000) return null;
    safeFiles.push({
      name: filename,
      language: String(file.language || "text").slice(0, 30),
      content: file.content,
    });
  }
  return { name, files: safeFiles };
}

export async function GET(request) {
  try {
    const context = await getContext(request);
    if (!context) return NextResponse.json({ error: "Sign in with GitHub to access saved projects." }, { status: 401 });
    const id = request.nextUrl.searchParams.get("id");
    if (id) {
      if (!/^\\d+$/.test(id)) return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
      const rows = await context.sql`SELECT id, name, files, created_at, updated_at FROM developer_projects WHERE id = ${id}::bigint AND github_user_id = ${context.userId}::bigint LIMIT 1`;
      if (!rows.length) return NextResponse.json({ error: "Project not found." }, { status: 404 });
      return NextResponse.json({ project: rows[0] });
    }
    const rows = await context.sql`SELECT id, name, created_at, updated_at FROM developer_projects WHERE github_user_id = ${context.userId}::bigint ORDER BY updated_at DESC LIMIT 50`;
    return NextResponse.json({ projects: rows });
  } catch (error) {
    console.error("[Developer Projects] Read failed:", error?.message);
    return NextResponse.json({ error: "Saved projects are temporarily unavailable." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const context = await getContext(request);
    if (!context) return NextResponse.json({ error: "Sign in with GitHub to save projects." }, { status: 401 });
    const body = await request.json();
    const project = validateProject(body);
    if (!project) return NextResponse.json({ error: "Project data is invalid or exceeds the workspace size limit." }, { status: 400 });
    const id = body.id == null ? null : String(body.id);
    if (id && !/^\\d+$/.test(id)) return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
    if (id) {
      const rows = await context.sql`UPDATE developer_projects SET name = ${project.name}, files = ${JSON.stringify(project.files)}::jsonb, updated_at = NOW() WHERE id = ${id}::bigint AND github_user_id = ${context.userId}::bigint RETURNING id, name, updated_at`;
      if (!rows.length) return NextResponse.json({ error: "Project not found." }, { status: 404 });
      return NextResponse.json({ success: true, project: rows[0] });
    }
    const rows = await context.sql`INSERT INTO developer_projects (github_user_id, name, files) VALUES (${context.userId}::bigint, ${project.name}, ${JSON.stringify(project.files)}::jsonb) RETURNING id, name, updated_at`;
    return NextResponse.json({ success: true, project: rows[0] });
  } catch (error) {
    console.error("[Developer Projects] Save failed:", error?.message);
    return NextResponse.json({ error: "Unable to save this project right now." }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const context = await getContext(request);
    if (!context) return NextResponse.json({ error: "Sign in with GitHub to delete saved projects." }, { status: 401 });
    const id = request.nextUrl.searchParams.get("id") || "";
    if (!/^\\d+$/.test(id)) return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
    const rows = await context.sql`DELETE FROM developer_projects WHERE id = ${id}::bigint AND github_user_id = ${context.userId}::bigint RETURNING id`;
    if (!rows.length) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Developer Projects] Delete failed:", error?.message);
    return NextResponse.json({ error: "Unable to delete this project right now." }, { status: 500 });
  }
}
