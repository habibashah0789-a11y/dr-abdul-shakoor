import crypto from "crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/src/lib/admin-auth";
import {
  buildLinkedInAuthUrl,
  getLinkedInOAuthConfig,
} from "@/src/lib/linkedin-api";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const config = getLinkedInOAuthConfig();
  if (!config.configured) {
    return NextResponse.json(
      {
        error:
          "LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET are not configured in .env.local.",
      },
      { status: 503 }
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const authUrl = buildLinkedInAuthUrl(state);

  const res = NextResponse.redirect(authUrl);
  res.cookies.set("linkedin_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return res;
}
