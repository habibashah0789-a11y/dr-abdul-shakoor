import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/src/lib/admin-auth";
import {
  getPublishedUpdates,
  PortfolioUpdate,
  readUpdatesDb,
  writeUpdatesDb,
} from "@/src/lib/linkedin-store";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const showAll = url.searchParams.get("all") === "1";

  if (showAll) {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = await readUpdatesDb();
    const sorted = [...db.updates].sort(
      (a, b) =>
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );
    return NextResponse.json({ items: sorted, total: sorted.length });
  }

  const limitParam = url.searchParams.get("limit");
  const offsetParam = url.searchParams.get("offset");
  const limit = limitParam ? Math.min(Math.max(Number(limitParam), 1), 50) : undefined;
  const offset = offsetParam ? Math.max(Number(offsetParam), 0) : 0;

  const { items, total } = await getPublishedUpdates(limit, offset);
  return NextResponse.json({ items, total });
}

export async function POST(request: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const postText = typeof body.post_text === "string" ? body.post_text.trim() : "";
    const postUrl = typeof body.post_url === "string" ? body.post_url.trim() : "";
    const mediaUrl =
      typeof body.media_url === "string" && body.media_url.trim()
        ? body.media_url.trim()
        : null;
    const publishedAt =
      typeof body.published_at === "string" && body.published_at.trim()
        ? new Date(body.published_at).toISOString()
        : new Date().toISOString();
    const status = body.status === "draft" ? "draft" : "published";

    if (postText.length < 10 || postText.length > 5000) {
      return NextResponse.json(
        { error: "Announcement text must be between 10 and 5000 characters." },
        { status: 400 }
      );
    }

    if (postUrl && !/^https?:\/\//i.test(postUrl)) {
      return NextResponse.json(
        { error: "Post URL must start with http:// or https://." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const record: PortfolioUpdate = {
      id: crypto.randomUUID(),
      external_post_id: null,
      platform: postUrl.includes("linkedin.com") ? "linkedin" : "portfolio",
      author_name: "Dr. Abdul Shakoor",
      post_text: postText,
      post_url:
        postUrl ||
        "https://www.linkedin.com/in/dr-abdul-shakoor-pfhea-66309651/",
      media_url: mediaUrl,
      published_at: publishedAt,
      synchronized_at: null,
      source_type: "admin_manual",
      status,
      created_at: now,
      updated_at: now,
    };

    const db = await readUpdatesDb();
    db.updates.unshift(record);
    await writeUpdatesDb(db);

    return NextResponse.json({ item: record }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create announcement." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id : "";
    if (!id) {
      return NextResponse.json({ error: "Missing update ID." }, { status: 400 });
    }

    const db = await readUpdatesDb();
    const idx = db.updates.findIndex((u) => u.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Announcement not found." }, { status: 404 });
    }

    const existing = db.updates[idx];
    const nextText =
      typeof body.post_text === "string"
        ? body.post_text.trim()
        : existing.post_text;
    const nextUrl =
      typeof body.post_url === "string"
        ? body.post_url.trim()
        : existing.post_url;
    const nextMedia =
      body.media_url === null
        ? null
        : typeof body.media_url === "string"
        ? body.media_url.trim() || null
        : existing.media_url;
    const nextStatus =
      body.status === "draft" || body.status === "published"
        ? body.status
        : existing.status;
    const nextPublished =
      typeof body.published_at === "string" && body.published_at.trim()
        ? new Date(body.published_at).toISOString()
        : existing.published_at;

    db.updates[idx] = {
      ...existing,
      post_text: nextText,
      post_url: nextUrl,
      media_url: nextMedia,
      status: nextStatus,
      published_at: nextPublished,
      updated_at: new Date().toISOString(),
    };

    await writeUpdatesDb(db);
    return NextResponse.json({ item: db.updates[idx] });
  } catch {
    return NextResponse.json(
      { error: "Unable to update announcement." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing update ID." }, { status: 400 });
  }

  const db = await readUpdatesDb();
  const filtered = db.updates.filter((u) => u.id !== id);
  if (filtered.length === db.updates.length) {
    return NextResponse.json({ error: "Announcement not found." }, { status: 404 });
  }

  db.updates = filtered;
  await writeUpdatesDb(db);
  return NextResponse.json({ ok: true });
}
