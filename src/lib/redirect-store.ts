import { getDb } from "./mongodb";
import { siteConfig } from "@/config/site";
import type { RedirectRule, RedirectType, RedirectStatus } from "@/types/admin";

async function col() {
  const db = await getDb();
  return db.collection("redirects");
}

function generateId(): string {
  return "redir-" + Math.random().toString(36).slice(2, 10);
}

// ─── Path normalization ─────────────────────────────────────────────────────

function stripDomain(input: string): string {
  const trimmed = input.trim();
  try {
    const u = new URL(trimmed);
    return u.pathname + u.search + u.hash;
  } catch {
    return trimmed; // not an absolute URL — already a bare path
  }
}

/**
 * Normalizes the *source* side of a redirect into a stable lookup key:
 * strips domain (in case a full old URL was pasted), lowercases, drops any
 * query/hash (redirects match on path only), enforces a single leading
 * slash and no trailing slash. "/Misrepresentation/" and
 * "https://zfcanada.com/misrepresentation" both normalize to
 * "/misrepresentation", so old WordPress URLs match regardless of how
 * they're entered.
 */
export function normalizeFromPath(raw: string): string {
  let p = stripDomain(raw);
  p = p.split("?")[0].split("#")[0];
  p = p.toLowerCase().trim();
  if (!p.startsWith("/")) p = "/" + p;
  p = p.replace(/\/{2,}/g, "/");
  if (p.length > 1) p = p.replace(/\/+$/, "");
  return p || "/";
}

/**
 * Normalizes the *destination* side. Left mostly as-is (case, query string,
 * and trailing slash are all meaningful on a real target URL) — external
 * URLs pass through untouched, relative paths just get a leading slash.
 */
export function normalizeToPath(raw: string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  let p = trimmed;
  if (!p.startsWith("/")) p = "/" + p;
  return p.replace(/\/{2,}/g, "/");
}

// A redirect that ultimately points back at its own source (same path on
// this site) is a loop, not a redirect — this only flags same-site loops;
// an external destination that happens to share a path segment with our
// own site is not a loop.
function isSelfLoop(fromPath: string, toPath: string): boolean {
  if (/^https?:\/\//i.test(toPath)) {
    try {
      const dest = new URL(toPath);
      const ourHost = new URL(siteConfig.siteUrl).hostname.replace(/^www\./, "");
      if (dest.hostname.replace(/^www\./, "") !== ourHost) return false;
      return normalizeFromPath(dest.pathname) === fromPath;
    } catch {
      return false;
    }
  }
  return normalizeFromPath(toPath) === fromPath;
}

// ─── Errors ──────────────────────────────────────────────────────────────────

export class DuplicateRedirectError extends Error {
  constructor(public fromPath: string) {
    super(`A redirect for "${fromPath}" already exists.`);
    this.name = "DuplicateRedirectError";
  }
}

// ─── CRUD ────────────────────────────────────────────────────────────────────

export type ListParams = {
  search?: string;
  status?: RedirectStatus | "all";
  page?: number;
  limit?: number;
};

export async function listRedirects(params: ListParams = {}) {
  const { search = "", status = "all", page = 1, limit = 100 } = params;
  const c = await col();

  const filter: Record<string, unknown> = {};
  if (status !== "all") filter.status = status;
  if (search.trim()) {
    const q = search.trim();
    filter.$or = [
      { fromPath: { $regex: q, $options: "i" } },
      { toPath: { $regex: q, $options: "i" } },
      { notes: { $regex: q, $options: "i" } },
    ];
  }

  const total = await c.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);

  const redirects = (await c
    .find(filter, { projection: { _id: 0 } })
    .sort({ createdAt: -1 })
    .skip((safePage - 1) * limit)
    .limit(limit)
    .toArray()) as unknown as RedirectRule[];

  return { redirects, total, totalPages, page: safePage };
}

export async function getRedirectById(id: string): Promise<RedirectRule | undefined> {
  const c = await col();
  const r = await c.findOne({ id }, { projection: { _id: 0 } });
  return (r ?? undefined) as RedirectRule | undefined;
}

async function findByFromPath(fromPath: string, excludeId?: string): Promise<RedirectRule | undefined> {
  const c = await col();
  const filter: Record<string, unknown> = { fromPath };
  if (excludeId) filter.id = { $ne: excludeId };
  const r = await c.findOne(filter, { projection: { _id: 0 } });
  return (r ?? undefined) as RedirectRule | undefined;
}

export type CreateInput = {
  fromPath: string;
  toPath: string;
  type?: RedirectType;
  status?: RedirectStatus;
  notes?: string;
};

export async function createRedirect(input: CreateInput): Promise<RedirectRule> {
  const c = await col();
  const fromPath = normalizeFromPath(input.fromPath);
  const toPath = normalizeToPath(input.toPath);

  if (!fromPath || fromPath === "/") throw new Error("Source path can't be empty or the homepage.");
  if (!toPath) throw new Error("Destination is required.");
  if (isSelfLoop(fromPath, toPath)) throw new Error("Destination can't be the same as the source — that would be a redirect loop.");

  if (await findByFromPath(fromPath)) throw new DuplicateRedirectError(fromPath);

  const now = new Date().toISOString();
  const rule: RedirectRule = {
    id: generateId(),
    fromPath,
    toPath,
    type: input.type ?? "301",
    status: input.status ?? "active",
    notes: input.notes?.trim() ?? "",
    hitCount: 0,
    lastHitAt: null,
    createdAt: now,
    updatedAt: now,
  };

  await c.insertOne({ ...rule });
  return rule;
}

export type UpdateInput = Partial<Pick<RedirectRule, "toPath" | "type" | "status" | "notes">> & { fromPath?: string };

export async function updateRedirect(id: string, input: UpdateInput): Promise<RedirectRule | null> {
  const c = await col();
  const existing = await getRedirectById(id);
  if (!existing) return null;

  const fromPath = input.fromPath !== undefined ? normalizeFromPath(input.fromPath) : existing.fromPath;
  const toPath = input.toPath !== undefined ? normalizeToPath(input.toPath) : existing.toPath;

  if (!fromPath || fromPath === "/") throw new Error("Source path can't be empty or the homepage.");
  if (!toPath) throw new Error("Destination is required.");
  if (isSelfLoop(fromPath, toPath)) throw new Error("Destination can't be the same as the source — that would be a redirect loop.");

  if (fromPath !== existing.fromPath) {
    const dupe = await findByFromPath(fromPath, id);
    if (dupe) throw new DuplicateRedirectError(fromPath);
  }

  const updated: RedirectRule = {
    ...existing,
    type: input.type ?? existing.type,
    status: input.status ?? existing.status,
    notes: input.notes !== undefined ? input.notes.trim() : existing.notes,
    fromPath,
    toPath,
    updatedAt: new Date().toISOString(),
  };

  await c.updateOne({ id }, { $set: updated });
  return updated;
}

export async function deleteRedirect(id: string): Promise<boolean> {
  const c = await col();
  const result = await c.deleteOne({ id });
  return result.deletedCount > 0;
}

export async function recordHit(id: string): Promise<void> {
  const c = await col();
  await c.updateOne({ id }, { $inc: { hitCount: 1 }, $set: { lastHitAt: new Date().toISOString() } });
}

export async function getStats() {
  const c = await col();
  const total = await c.countDocuments({});
  const active = await c.countDocuments({ status: "active" });
  const totalHitsAgg = await c.aggregate([{ $group: { _id: null, hits: { $sum: "$hitCount" } } }]).toArray();
  const totalHits = totalHitsAgg[0]?.hits ?? 0;
  return { total, active, inactive: total - active, totalHits };
}

// ─── Proxy cache lookup ──────────────────────────────────────────────────────
// Minimal projection, active rules only — this is what src/proxy.ts loads
// into its in-memory cache (refreshed periodically, not queried per request).

export interface ActiveRedirectEntry {
  id: string;
  toPath: string;
  type: RedirectType;
}

export async function getActiveRedirectMap(): Promise<Map<string, ActiveRedirectEntry>> {
  const c = await col();
  const rows = (await c
    .find({ status: "active" }, { projection: { _id: 0, id: 1, fromPath: 1, toPath: 1, type: 1 } })
    .toArray()) as unknown as { id: string; fromPath: string; toPath: string; type: RedirectType }[];

  const map = new Map<string, ActiveRedirectEntry>();
  for (const r of rows) map.set(r.fromPath, { id: r.id, toPath: r.toPath, type: r.type });
  return map;
}

// ─── Bulk import ─────────────────────────────────────────────────────────────
// Forgiving parser so this can take a raw paste from a spreadsheet or a
// plain list, not just strict CSV. Accepted per line:
//   /old-path -> /new-path
//   /old-path -> /new-path -> 302
//   /old-path, /new-path, 301
//   /old-path	/new-path        (tab-separated — e.g. pasted from Excel/Sheets)
//   https://zfcanada.com/old-path  /services/new-path
// Blank lines and lines starting with # are skipped silently.

export interface BulkImportResult {
  created: RedirectRule[];
  skipped: { line: string; reason: string }[];
}

function parseBulkLine(line: string): { fromPath: string; toPath: string; type: RedirectType } | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) return null;

  let parts: string[];
  if (trimmed.includes("->")) parts = trimmed.split("->");
  else if (trimmed.includes("\t")) parts = trimmed.split("\t");
  else if (trimmed.includes(",")) parts = trimmed.split(",");
  else parts = trimmed.split(/\s+/);

  const [from, to, type] = parts.map((p) => p.trim()).filter(Boolean);
  if (!from || !to) return null;
  return { fromPath: from, toPath: to, type: type === "302" ? "302" : "301" };
}

export async function bulkCreateRedirects(rawText: string): Promise<BulkImportResult> {
  const lines = rawText.split(/\r?\n/);
  const created: RedirectRule[] = [];
  const skipped: { line: string; reason: string }[] = [];

  for (const line of lines) {
    const parsed = parseBulkLine(line);
    if (!parsed) {
      if (line.trim()) skipped.push({ line: line.trim(), reason: "Couldn't parse this line — expected \"/old -> /new\"." });
      continue;
    }
    try {
      const rule = await createRedirect({ fromPath: parsed.fromPath, toPath: parsed.toPath, type: parsed.type });
      created.push(rule);
    } catch (err) {
      skipped.push({ line: line.trim(), reason: err instanceof Error ? err.message : "Failed to create." });
    }
  }

  return { created, skipped };
}
