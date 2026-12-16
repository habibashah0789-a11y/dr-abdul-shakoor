import crypto from "crypto";
import {
  getDecryptedAccessToken,
  getLinkedInStatus,
  LinkedInStatusRecord,
  PortfolioUpdate,
  readUpdatesDb,
  saveLinkedInAuth,
  SyncStateLabel,
  writeUpdatesDb,
} from "./linkedin-store";

let isSyncing = false;

export function getLinkedInOAuthConfig() {
  const clientId = process.env.LINKEDIN_CLIENT_ID?.trim() || "";
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET?.trim() || "";
  const redirectUri =
    process.env.LINKEDIN_REDIRECT_URI?.trim() ||
    "http://localhost:3000/api/linkedin/oauth/callback";
  return {
    clientId,
    clientSecret,
    redirectUri,
    configured: Boolean(clientId && clientSecret),
  };
}

export function buildLinkedInAuthUrl(state: string): string {
  const { clientId, redirectUri } = getLinkedInOAuthConfig();
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    // Requesting OpenID profile + member social reading (r_member_social requires LinkedIn approval)
    scope: "openid profile r_member_social",
  });
  return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
}

export async function exchangeCodeForToken(code: string) {
  const { clientId, clientSecret, redirectUri } = getLinkedInOAuthConfig();
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    client_id: clientId,
    client_secret: clientSecret,
  });

  const res = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(
      data?.error_description || data?.error || "Failed to exchange OAuth code."
    );
  }

  return {
    accessToken: String(data.access_token),
    expiresIn: Number(data.expires_in || 5184000),
    scope: String(data.scope || ""),
  };
}

export async function fetchLinkedInIdentity(accessToken: string) {
  const res = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    return { memberId: null, authorName: "Dr. Abdul Shakoor" };
  }
  const data = await res.json();
  return {
    memberId: data?.sub ? String(data.sub) : null,
    authorName: data?.name ? String(data.name) : "Dr. Abdul Shakoor",
  };
}

export async function syncLinkedInPosts(): Promise<{
  state: SyncStateLabel;
  added: number;
  message: string;
}> {
  if (isSyncing) {
    return {
      state: "sync_failed",
      added: 0,
      message: "A synchronization job is already in progress.",
    };
  }

  isSyncing = true;
  try {
    const status = await getLinkedInStatus();
    const token = await getDecryptedAccessToken();

    if (!status.connected || !token) {
      return {
        state: "not_connected",
        added: 0,
        message: "LinkedIn account is not connected.",
      };
    }

    if (status.expiresAt && Date.now() > status.expiresAt) {
      const updated: LinkedInStatusRecord = {
        ...status,
        lastSyncState: "token_expired",
        lastSyncError: "LinkedIn access token has expired. Please reauthorize.",
      };
      await saveLinkedInAuth(token, updated);
      return {
        state: "token_expired",
        added: 0,
        message: updated.lastSyncError!,
      };
    }

    const memberUrn = status.memberId
      ? status.memberId.startsWith("urn:li:")
        ? status.memberId
        : `urn:li:person:${status.memberId}`
      : null;

    if (!memberUrn) {
      const msg = "Missing LinkedIn member URN. Please reauthorize LinkedIn.";
      await saveLinkedInAuth(token, {
        ...status,
        lastSyncState: "sync_failed",
        lastSyncError: msg,
      });
      return { state: "sync_failed", added: 0, message: msg };
    }

    const res = await fetch(
      `https://api.linkedin.com/rest/posts?author=${encodeURIComponent(
        memberUrn
      )}&q=author&count=10`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "X-Restli-Protocol-Version": "2.0.0",
          "LinkedIn-Version": "202405",
        },
      }
    );

    const nowIso = new Date().toISOString();

    if (res.status === 401) {
      const msg = "LinkedIn access token expired or revoked. Please reauthorize.";
      await saveLinkedInAuth(token, {
        ...status,
        lastSyncState: "token_expired",
        lastSyncError: msg,
      });
      return { state: "token_expired", added: 0, message: msg };
    }

    if (res.status === 403) {
      const msg =
        "LinkedIn API permission unavailable: Personal-profile post reading (r_member_social) requires approved LinkedIn Developer partner access. Use the 'Manage Professional Updates' admin fallback below.";
      await saveLinkedInAuth(token, {
        ...status,
        permissionStatus: "restricted",
        lastSyncState: "permission_unavailable",
        lastSyncError: msg,
      });
      return { state: "permission_unavailable", added: 0, message: msg };
    }

    if (res.status === 429) {
      const msg = "LinkedIn API rate limit reached. Please try again later.";
      await saveLinkedInAuth(token, {
        ...status,
        lastSyncState: "rate_limited",
        lastSyncError: msg,
      });
      return { state: "rate_limited", added: 0, message: msg };
    }

    if (!res.ok) {
      const msg = `LinkedIn API error (HTTP ${res.status}).`;
      await saveLinkedInAuth(token, {
        ...status,
        lastSyncState: "sync_failed",
        lastSyncError: msg,
      });
      return { state: "sync_failed", added: 0, message: msg };
    }

    const payload = await res.json();
    const elements = Array.isArray(payload?.elements) ? payload.elements : [];
    const db = await readUpdatesDb();
    let added = 0;

    for (const item of elements) {
      const externalId = item?.id ? String(item.id) : null;
      const text = item?.commentary ? String(item.commentary).trim() : "";
      if (!externalId || !text) continue;

      const existingIdx = db.updates.findIndex(
        (u) => u.external_post_id === externalId
      );
      const publishedMs = item?.publishedAt || item?.createdAt || Date.now();
      const postUrl = `https://www.linkedin.com/feed/update/${encodeURIComponent(
        externalId
      )}/`;

      if (existingIdx >= 0) {
        db.updates[existingIdx] = {
          ...db.updates[existingIdx],
          post_text: text,
          post_url: postUrl,
          synchronized_at: nowIso,
          updated_at: nowIso,
        };
      } else {
        const record: PortfolioUpdate = {
          id: crypto.randomUUID(),
          external_post_id: externalId,
          platform: "linkedin",
          author_name: status.authorName || "Dr. Abdul Shakoor",
          post_text: text,
          post_url: postUrl,
          media_url: null,
          published_at: new Date(publishedMs).toISOString(),
          synchronized_at: nowIso,
          source_type: "linkedin_api",
          status: "published",
          created_at: nowIso,
          updated_at: nowIso,
        };
        db.updates.push(record);
        added += 1;
      }
    }

    const state: SyncStateLabel = added > 0 ? "sync_success" : "no_new_posts";
    const message =
      added > 0
        ? `Synchronized ${added} new LinkedIn announcement(s).`
        : "Synchronization completed. No new posts found.";

    db.syncHistory.unshift({
      timestamp: nowIso,
      state,
      added,
      message,
    });
    db.syncHistory = db.syncHistory.slice(0, 25);

    await writeUpdatesDb(db);
    await saveLinkedInAuth(token, {
      ...status,
      permissionStatus: "approved",
      lastSyncAt: nowIso,
      lastSyncState: state,
      lastSyncError: null,
    });

    return { state, added, message };
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Unexpected synchronization error.";
    return { state: "sync_failed", added: 0, message: msg };
  } finally {
    isSyncing = false;
  }
}
