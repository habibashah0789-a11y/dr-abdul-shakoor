import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  exchangeCodeForToken,
  fetchLinkedInIdentity,
} from "@/src/lib/linkedin-api";
import { saveLinkedInAuth } from "@/src/lib/linkedin-store";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");
  const oauthErrorDesc = url.searchParams.get("error_description");

  const adminRedirect = new URL("/admin", request.url);

  if (oauthError) {
    adminRedirect.searchParams.set(
      "linkedin_error",
      oauthErrorDesc || oauthError
    );
    return NextResponse.redirect(adminRedirect);
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get("linkedin_oauth_state")?.value;

  if (!code || !state || !expectedState || state !== expectedState) {
    adminRedirect.searchParams.set(
      "linkedin_error",
      "Invalid OAuth state. Authorization could not be verified."
    );
    const res = NextResponse.redirect(adminRedirect);
    res.cookies.delete("linkedin_oauth_state");
    return res;
  }

  try {
    const tokenResult = await exchangeCodeForToken(code);
    const identity = await fetchLinkedInIdentity(tokenResult.accessToken);
    const hasReadScope = tokenResult.scope.includes("r_member_social");

    await saveLinkedInAuth(tokenResult.accessToken, {
      connected: true,
      memberId: identity.memberId,
      authorName: identity.authorName,
      permissionStatus: hasReadScope ? "approved" : "restricted",
      lastSyncAt: null,
      lastSyncState: hasReadScope ? "connected" : "permission_unavailable",
      lastSyncError: hasReadScope
        ? null
        : "Connected, but r_member_social permission was not granted by LinkedIn. Use the Admin Fallback to publish updates.",
      expiresAt: Date.now() + tokenResult.expiresIn * 1000,
    });

    adminRedirect.searchParams.set("linkedin_connected", "1");
    const res = NextResponse.redirect(adminRedirect);
    res.cookies.delete("linkedin_oauth_state");
    return res;
  } catch (err) {
    adminRedirect.searchParams.set(
      "linkedin_error",
      err instanceof Error ? err.message : "OAuth token exchange failed."
    );
    const res = NextResponse.redirect(adminRedirect);
    res.cookies.delete("linkedin_oauth_state");
    return res;
  }
}
