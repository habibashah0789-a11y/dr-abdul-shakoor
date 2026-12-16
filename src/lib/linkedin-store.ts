import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export type UpdateSourceType = "linkedin_api" | "admin_manual";
export type UpdateStatus = "published" | "draft";

export interface PortfolioUpdate {
  id: string;
  external_post_id: string | null;
  platform: "linkedin" | "portfolio";
  author_name: string;
  post_text: string;
  post_url: string;
  media_url: string | null;
  published_at: string;
  synchronized_at: string | null;
  source_type: UpdateSourceType;
  status: UpdateStatus;
  created_at: string;
  updated_at: string;
}

export type SyncStateLabel =
  | "not_connected"
  | "connected"
  | "permission_unavailable"
  | "token_expired"
  | "rate_limited"
  | "sync_success"
  | "no_new_posts"
  | "sync_failed";

export interface LinkedInStatusRecord {
  connected: boolean;
  memberId: string | null;
  authorName: string | null;
  permissionStatus: "unknown" | "approved" | "restricted";
  lastSyncAt: string | null;
  lastSyncState: SyncStateLabel;
  lastSyncError: string | null;
  expiresAt: number | null;
}

interface UpdatesDatabase {
  updates: PortfolioUpdate[];
  syncHistory: {
    timestamp: string;
    state: SyncStateLabel;
    added: number;
    message: string;
  }[];
}

interface EncryptedAuthRecord {
  iv: string;
  tag: string;
  ciphertext: string;
  status: LinkedInStatusRecord;
}

const DATA_DIR = path.join(process.cwd(), "data");
const UPDATES_DB_PATH = path.join(DATA_DIR, "updates-db.json");
const AUTH_DB_PATH = path.join(DATA_DIR, "linkedin-auth.json");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

function getEncryptionKey(): Buffer {
  const secret =
    process.env.LINKEDIN_CLIENT_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "local-dev-encryption-key";
  return crypto.createHash("sha256").update(secret).digest();
}

function encryptText(plain: string): { iv: string; tag: string; ciphertext: string } {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    iv: iv.toString("hex"),
    tag: tag.toString("hex"),
    ciphertext: encrypted.toString("hex"),
  };
}

function decryptText(ivHex: string, tagHex: string, cipherHex: string): string | null {
  try {
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      getEncryptionKey(),
      Buffer.from(ivHex, "hex")
    );
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const plain = Buffer.concat([
      decipher.update(Buffer.from(cipherHex, "hex")),
      decipher.final(),
    ]);
    return plain.toString("utf8");
  } catch {
    return null;
  }
}

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

export async function readUpdatesDb(): Promise<UpdatesDatabase> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(UPDATES_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as UpdatesDatabase;
    return {
      updates: Array.isArray(parsed.updates) ? parsed.updates : [],
      syncHistory: Array.isArray(parsed.syncHistory) ? parsed.syncHistory : [],
    };
  } catch {
    return { updates: [], syncHistory: [] };
  }
}

export async function writeUpdatesDb(db: UpdatesDatabase): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(UPDATES_DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

export async function getPublishedUpdates(limit?: number, offset = 0) {
  const db = await readUpdatesDb();
  const published = db.updates
    .filter((u) => u.status === "published")
    .sort(
      (a, b) =>
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );
  const total = published.length;
  const items =
    typeof limit === "number"
      ? published.slice(offset, offset + limit)
      : published.slice(offset);
  return { items, total };
}

export async function getLinkedInStatus(): Promise<LinkedInStatusRecord> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(AUTH_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as EncryptedAuthRecord;
    return parsed.status;
  } catch {
    // Check env fallback if configured manually
    if (process.env.LINKEDIN_ACCESS_TOKEN && process.env.LINKEDIN_MEMBER_ID) {
      return {
        connected: true,
        memberId: process.env.LINKEDIN_MEMBER_ID,
        authorName: "Dr. Abdul Shakoor",
        permissionStatus: "unknown",
        lastSyncAt: null,
        lastSyncState: "connected",
        lastSyncError: null,
        expiresAt: null,
      };
    }
    return {
      connected: false,
      memberId: null,
      authorName: null,
      permissionStatus: "unknown",
      lastSyncAt: null,
      lastSyncState: "not_connected",
      lastSyncError: null,
      expiresAt: null,
    };
  }
}

export async function getDecryptedAccessToken(): Promise<string | null> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(AUTH_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as EncryptedAuthRecord;
    if (!parsed.ciphertext) return process.env.LINKEDIN_ACCESS_TOKEN || null;
    return decryptText(parsed.iv, parsed.tag, parsed.ciphertext);
  } catch {
    return process.env.LINKEDIN_ACCESS_TOKEN || null;
  }
}

export async function saveLinkedInAuth(
  accessToken: string | null,
  status: LinkedInStatusRecord
): Promise<void> {
  await ensureDataDir();
  const encrypted = accessToken
    ? encryptText(accessToken)
    : { iv: "", tag: "", ciphertext: "" };
  const record: EncryptedAuthRecord = {
    ...encrypted,
    status,
  };
  await fs.writeFile(AUTH_DB_PATH, JSON.stringify(record, null, 2), "utf8");
}

export async function clearLinkedInAuth(): Promise<void> {
  await ensureDataDir();
  try {
    await fs.unlink(AUTH_DB_PATH);
  } catch {
    // Already disconnected
  }
}
