import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/src/lib/admin-auth";
import { syncLinkedInPosts } from "@/src/lib/linkedin-api";

export async function POST() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await syncLinkedInPosts();
  return NextResponse.json(result, { status: 200 });
}

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await syncLinkedInPosts();
  return NextResponse.json(result, { status: 200 });
}
