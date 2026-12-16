import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/src/lib/admin-auth";
import {
  clearLinkedInAuth,
  getLinkedInStatus,
  readUpdatesDb,
} from "@/src/lib/linkedin-store";
import { getLinkedInOAuthConfig } from "@/src/lib/linkedin-api";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const status = await getLinkedInStatus();
  const db = await readUpdatesDb();
  const oauth = getLinkedInOAuthConfig();

  const synchronizedCount = db.updates.filter(
    (u) => u.source_type === "linkedin_api"
  ).length;
  const manualCount = db.updates.filter(
    (u) => u.source_type === "admin_manual"
  ).length;

  return NextResponse.json({
    oauthConfigured: oauth.configured,
    status,
    synchronizedCount,
    manualCount,
    syncHistory: db.syncHistory,
  });
}

export async function DELETE() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await clearLinkedInAuth();
  return NextResponse.json({ ok: true });
}
