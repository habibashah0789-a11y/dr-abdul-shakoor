"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Lock,
  LogOut,
  RefreshCw,
  Link2,
  Unlink,
  Plus,
  Trash2,
  Edit3,
  Eye,
  Upload,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import type {
  LinkedInStatusRecord,
  PortfolioUpdate,
  SyncStateLabel,
} from "@/src/lib/linkedin-store";

interface SyncHistoryItem {
  timestamp: string;
  state: SyncStateLabel;
  added: number;
  message: string;
}

export default function AdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [oauthConfigured, setOauthConfigured] = useState(false);
  const [status, setStatus] = useState<LinkedInStatusRecord | null>(null);
  const [syncCount, setSyncCount] = useState(0);
  const [manualCount, setManualCount] = useState(0);
  const [syncHistory, setSyncHistory] = useState<SyncHistoryItem[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState("");

  const [updates, setUpdates] = useState<PortfolioUpdate[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [postText, setPostText] = useState("");
  const [postUrl, setPostUrl] = useState(
    "https://www.linkedin.com/in/dr-abdul-shakoor-pfhea-66309651/"
  );
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [publishedAt, setPublishedAt] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [postStatus, setPostStatus] = useState<"published" | "draft">("published");
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState("");

  const loadDashboardData = useCallback(async () => {
    const [statusRes, updatesRes] = await Promise.all([
      fetch("/api/linkedin/status"),
      fetch("/api/updates?all=1"),
    ]);

    if (statusRes.ok) {
      const s = await statusRes.json();
      setOauthConfigured(Boolean(s.oauthConfigured));
      setStatus(s.status);
      setSyncCount(s.synchronizedCount || 0);
      setManualCount(s.manualCount || 0);
      setSyncHistory(Array.isArray(s.syncHistory) ? s.syncHistory : []);
    }

    if (updatesRes.ok) {
      const u = await updatesRes.json();
      setUpdates(Array.isArray(u.items) ? u.items : []);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((data) => {
        setAuthConfigured(Boolean(data.configured));
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) {
          loadDashboardData();
        }
      })
      .finally(() => setAuthChecked(true));
  }, [loadDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data?.error || "Login failed.");
      return;
    }
    setAuthenticated(true);
    setPassword("");
    loadDashboardData();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const handleManualSync = async () => {
    setSyncing(true);
    setSyncFeedback("");
    try {
      const res = await fetch("/api/linkedin/sync", { method: "POST" });
      const data = await res.json();
      setSyncFeedback(data.message || "Synchronization finished.");
      await loadDashboardData();
    } catch {
      setSyncFeedback("Failed to run synchronization.");
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    await fetch("/api/linkedin/status", { method: "DELETE" });
    setSyncFeedback("LinkedIn account disconnected.");
    await loadDashboardData();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setFormError("");
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch("/api/updates/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Image upload failed.");
        return;
      }
      setMediaUrl(data.url);
    } catch {
      setFormError("Image upload failed.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setPostText("");
    setPostUrl("https://www.linkedin.com/in/dr-abdul-shakoor-pfhea-66309651/");
    setMediaUrl(null);
    setPublishedAt(new Date().toISOString().slice(0, 10));
    setPostStatus("published");
    setPreviewMode(false);
    setFormError("");
  };

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch("/api/updates", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          post_text: postText,
          post_url: postUrl,
          media_url: mediaUrl,
          published_at: publishedAt,
          status: postStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to save announcement.");
        return;
      }
      resetForm();
      await loadDashboardData();
    } catch {
      setFormError("Network error while saving announcement.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: PortfolioUpdate) => {
    setEditingId(item.id);
    setPostText(item.post_text);
    setPostUrl(item.post_url);
    setMediaUrl(item.media_url);
    setPublishedAt(item.published_at.slice(0, 10));
    setPostStatus(item.status);
    setPreviewMode(false);
    window.scrollTo({ top: 450, behavior: "smooth" });
  };

  const handleToggleStatus = async (item: PortfolioUpdate) => {
    await fetch("/api/updates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        status: item.status === "published" ? "draft" : "published",
      }),
    });
    await loadDashboardData();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/updates?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadDashboardData();
  };

  if (!authChecked) {
    return (
      <div className="bg-[#F8FAFC] py-20 text-center text-sm text-slate-500">
        Verifying administrator session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="bg-[#F8FAFC] py-16 sm:py-24">
        <div className="mx-auto max-w-md px-4">
          <div className="border border-slate-200 bg-white p-8">
            <div className="flex items-center gap-2.5 text-[#0B192C]">
              <Lock className="h-5 w-5 text-[#9A7B2C]" />
              <h1 className="font-editorial text-2xl font-semibold">
                Administrator Sign-In
              </h1>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Manage LinkedIn synchronization and portfolio announcements for Dr. Abdul Shakoor.
            </p>

            {!authConfigured && (
              <div className="mt-4 border border-amber-200 bg-amber-50 p-3.5 text-xs text-[#9A7B2C]">
                <strong>Setup Required:</strong> Add{" "}
                <code className="font-mono">ADMIN_PASSWORD</code> to{" "}
                <code className="font-mono">.env.local</code> and restart the server.
              </div>
            )}

            {authError && (
              <div className="mt-4 border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Administrator Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#0B192C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E293B]"
              >
                Sign In
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
              Portfolio Administration
            </span>
            <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#0B192C] sm:text-4xl">
              Manage Professional Updates &amp; LinkedIn Sync
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 border border-slate-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0B192C] hover:border-[#0B192C]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {/* LinkedIn Integration Panel */}
        <section className="mt-8 border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#0B192C]">
                LinkedIn Integration Status
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Official OAuth 2.0 connection and automated synchronization status.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {oauthConfigured && !status?.connected && (
                <a
                  href="/api/linkedin/oauth/start"
                  className="inline-flex items-center gap-2 bg-[#0B192C] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1E293B]"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Connect LinkedIn Account
                </a>
              )}
              {oauthConfigured && status?.connected && (
                <a
                  href="/api/linkedin/oauth/start"
                  className="inline-flex items-center gap-2 border border-slate-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0B192C] hover:border-[#0B192C]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Reauthorize
                </a>
              )}
              {status?.connected && (
                <>
                  <button
                    type="button"
                    onClick={handleManualSync}
                    disabled={syncing}
                    className="inline-flex items-center gap-2 bg-[#9A7B2C] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:opacity-90 disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
                    />
                    {syncing ? "Syncing..." : "Manual Sync"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    className="inline-flex items-center gap-2 border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-red-700 hover:bg-red-100"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                    Disconnect
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Connection
              </div>
              <div className="mt-1 text-sm font-semibold text-[#0B192C]">
                {status?.connected ? "Connected" : "Not Connected"}
              </div>
              {status?.authorName && (
                <div className="mt-0.5 text-xs text-slate-500">
                  {status.authorName}
                </div>
              )}
            </div>

            <div className="border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                API Permission
              </div>
              <div className="mt-1 text-sm font-semibold capitalize text-[#0B192C]">
                {status?.permissionStatus || "Unknown"}
              </div>
            </div>

            <div className="border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Last Sync
              </div>
              <div className="mt-1 text-sm font-semibold text-[#0B192C]">
                {status?.lastSyncAt
                  ? new Date(status.lastSyncAt).toLocaleString()
                  : "Never"}
              </div>
            </div>

            <div className="border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Stored Announcements
              </div>
              <div className="mt-1 text-sm font-semibold text-[#0B192C]">
                {syncCount} LinkedIn / {manualCount} Manual
              </div>
            </div>
          </div>

          {!oauthConfigured && (
            <div className="mt-4 flex items-start gap-2.5 border border-amber-200 bg-amber-50/70 p-4 text-xs text-[#9A7B2C]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>LinkedIn OAuth Not Configured:</strong> Add{" "}
                <code className="font-mono">LINKEDIN_CLIENT_ID</code> and{" "}
                <code className="font-mono">LINKEDIN_CLIENT_SECRET</code> to{" "}
                <code className="font-mono">.env.local</code>. Meanwhile, the{" "}
                <strong>Admin Fallback</strong> below is active so you can publish announcements immediately.
              </span>
            </div>
          )}

          {status?.lastSyncError && (
            <div className="mt-4 flex items-start gap-2.5 border border-red-200 bg-red-50 p-4 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{status.lastSyncError}</span>
            </div>
          )}

          {syncFeedback && (
            <div className="mt-4 flex items-start gap-2.5 border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs text-[#0B192C]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7B2C]" />
              <span>{syncFeedback}</span>
            </div>
          )}
        </section>

        {/* Manage Professional Updates (Admin Fallback & Publisher) */}
        <section className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-xl font-semibold text-[#0B192C]">
                  {editingId ? "Edit Announcement" : "Manage Professional Updates"}
                </h2>
                <button
                  type="button"
                  onClick={() => setPreviewMode(!previewMode)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7B2C] hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {previewMode ? "Edit" : "Preview"}
                </button>
              </div>

              {formError && (
                <div className="mt-4 border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {formError}
                </div>
              )}

              {previewMode ? (
                <div className="mt-5 border border-slate-200 bg-[#F8FAFC] p-5">
                  {mediaUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={mediaUrl}
                      alt="Preview"
                      className="mb-4 aspect-[16/9] w-full object-cover"
                    />
                  )}
                  <div className="text-xs text-slate-500">
                    {publishedAt} • Official Update (Admin Manual)
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-[#0B192C]">
                    {postText || "Announcement text preview..."}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSaveUpdate} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Announcement Text
                    </label>
                    <textarea
                      required
                      minLength={10}
                      rows={5}
                      value={postText}
                      onChange={(e) => setPostText(e.target.value)}
                      placeholder="Paste or write Dr. Abdul Shakoor's announcement..."
                      className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] p-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Original LinkedIn Post URL
                    </label>
                    <input
                      type="url"
                      value={postUrl}
                      onChange={(e) => setPostUrl(e.target.value)}
                      className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Publication Date
                      </label>
                      <input
                        type="date"
                        value={publishedAt}
                        onChange={(e) => setPublishedAt(e.target.value)}
                        className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0B192C]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Status
                      </label>
                      <select
                        value={postStatus}
                        onChange={(e) =>
                          setPostStatus(
                            e.target.value === "draft" ? "draft" : "published"
                          )
                        }
                        className="mt-1.5 w-full border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0B192C]"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Approved Image (Optional, JPG/PNG/WEBP ≤ 5 MB)
                    </label>
                    <div className="mt-1.5 flex items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 border border-slate-300 bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#0B192C] hover:border-[#0B192C]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {uploadingImage ? "Uploading..." : "Upload Image"}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                      {mediaUrl && (
                        <button
                          type="button"
                          onClick={() => setMediaUrl(null)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Remove Image
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 bg-[#0B192C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E293B] disabled:opacity-60"
                    >
                      <Plus className="h-4 w-4" />
                      {saving
                        ? "Saving..."
                        : editingId
                        ? "Update Announcement"
                        : "Publish Announcement"}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="border border-slate-300 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Existing Updates List + Sync History */}
          <div className="space-y-6 lg:col-span-7">
            <div className="border border-slate-200 bg-white p-6">
              <h2 className="font-editorial text-xl font-semibold text-[#0B192C]">
                Published &amp; Draft Announcements ({updates.length})
              </h2>
              {updates.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No announcements yet. Use the form on the left or connect LinkedIn API sync.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {updates.map((item) => (
                    <div
                      key={item.id}
                      className="border border-slate-200 bg-[#F8FAFC] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 font-semibold uppercase tracking-wider ${
                              item.status === "published"
                                ? "bg-[#0B192C] text-white"
                                : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {item.status}
                          </span>
                          <span className="border border-slate-200 bg-white px-2 py-0.5 font-semibold text-[#9A7B2C]">
                            {item.source_type === "linkedin_api"
                              ? "linkedin_api"
                              : "admin_manual"}
                          </span>
                          <span className="text-slate-500">
                            {new Date(item.published_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item)}
                            className="text-xs font-medium text-slate-600 hover:text-[#0B192C]"
                          >
                            {item.status === "published" ? "Unpublish" : "Publish"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            aria-label="Edit announcement"
                            className="p-1 text-slate-500 hover:text-[#0B192C]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            aria-label="Delete announcement"
                            className="p-1 text-slate-500 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 line-clamp-3 text-sm text-slate-700">
                        {item.post_text}
                      </p>
                      <a
                        href={item.post_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs text-[#9A7B2C] hover:underline"
                      >
                        LinkedIn Post <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {syncHistory.length > 0 && (
              <div className="border border-slate-200 bg-white p-6">
                <h2 className="font-editorial text-xl font-semibold text-[#0B192C]">
                  Synchronization History
                </h2>
                <ul className="mt-4 space-y-2 text-xs">
                  {syncHistory.map((entry, idx) => (
                    <li
                      key={`${entry.timestamp}-${idx}`}
                      className="flex items-center justify-between border-b border-slate-100 pb-2 text-slate-600"
                    >
                      <span>
                        <strong className="text-[#0B192C]">{entry.state}</strong> —{" "}
                        {entry.message}
                      </span>
                      <span className="shrink-0 text-slate-400">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
