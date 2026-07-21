"use client";

import { useState, useEffect, useCallback, Fragment } from "react";
import type { RedirectRule, RedirectType, RedirectStatus } from "@/types/admin";
import { useToast } from "@/components/admin/toast";
import { TrashIcon, EditIcon, ChevronDownIcon } from "@/components/admin/icons";

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-400/20";

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// ─── Add-redirect form ──────────────────────────────────────────────────────

function AddRedirectForm({ onCreated }: { onCreated: () => void }) {
  const toast = useToast();
  const [fromPath, setFromPath] = useState("");
  const [toPath, setToPath] = useState("");
  const [type, setType] = useState<RedirectType>("301");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/redirects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromPath, toPath, type, notes }),
      });
      const json = await res.json();
      if (json.success) {
        onCreated();
        setFromPath("");
        setToPath("");
        setNotes("");
        setType("301");
        toast.success("Redirect added.");
      } else {
        setError(json.message || "Failed to add redirect.");
      }
    } catch {
      setError("Network error — could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-lg border border-zinc-200 bg-white p-5">
      <h2 className="mb-4 text-sm font-semibold text-zinc-900">Add a redirect</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr_auto]">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-500">Old URL</label>
          <input
            value={fromPath}
            onChange={(e) => setFromPath(e.target.value)}
            placeholder="/misrepresentation"
            className={inputClass}
            required
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-500">Redirects to</label>
          <input
            value={toPath}
            onChange={(e) => setToPath(e.target.value)}
            placeholder="/services/refused-applications"
            className={inputClass}
            required
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-500">Type</label>
          <select value={type} onChange={(e) => setType(e.target.value as RedirectType)} className={inputClass}>
            <option value="301">301 (permanent)</option>
            <option value="302">302 (temporary)</option>
          </select>
        </div>
      </div>
      <div className="mt-4">
        <label className="mb-1.5 block text-xs font-medium text-zinc-500">Notes (optional)</label>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. old WordPress blog post, merged into this services page"
          className={inputClass}
        />
      </div>
      {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={saving}
        className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? "Adding…" : "Add redirect"}
      </button>
    </form>
  );
}

// ─── Bulk import ─────────────────────────────────────────────────────────────

function BulkImport({ onImported }: { onImported: () => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ created: number; skipped: { line: string; reason: string }[] } | null>(null);

  async function run() {
    setImporting(true);
    setResult(null);
    try {
      const res = await fetch("/api/redirects/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const json = await res.json();
      if (json.success) {
        setResult({ created: json.data.created.length, skipped: json.data.skipped });
        if (json.data.created.length > 0) {
          setText("");
          onImported();
        }
      }
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="rounded-lg border border-zinc-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <div>
          <p className="text-sm font-semibold text-zinc-900">Bulk import</p>
          <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
            Paste many old → new URL pairs at once — handy when migrating a whole batch of old WordPress links.
          </p>
        </div>
        <ChevronDownIcon size={14} className={`shrink-0 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="border-t border-zinc-100 p-5">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            placeholder={
              "/misrepresentation -> /services/refused-applications\n" +
              "/old-blog-post -> /blog/new-slug -> 302\n" +
              "https://zfcanada.com/study-permit, /services/study-permits, 301"
            }
            className={`${inputClass} font-mono text-xs`}
          />
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            One per line: old URL, then new URL, separated by <code>-&gt;</code>, a comma, or a tab (pasting straight
            from a spreadsheet works). Add <code>302</code> at the end for a temporary redirect — defaults to 301.
            Lines starting with # are ignored.
          </p>
          <button
            type="button"
            onClick={run}
            disabled={importing || !text.trim()}
            className="mt-3 rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {importing ? "Importing…" : "Import"}
          </button>
          {result && (
            <div className="mt-4 rounded-md border border-zinc-200 bg-zinc-50 p-3 text-xs">
              <p className="font-medium text-zinc-700">{result.created} redirect(s) created.</p>
              {result.skipped.length > 0 && (
                <div className="mt-2">
                  <p className="font-medium text-zinc-500">{result.skipped.length} line(s) skipped:</p>
                  <ul className="mt-1 space-y-1">
                    {result.skipped.map((s, i) => (
                      <li key={i} className="text-zinc-500">
                        <code className="text-zinc-700">{s.line}</code> — {s.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Inline edit row ─────────────────────────────────────────────────────────

function EditRow({
  redirect,
  onSaved,
  onCancel,
}: {
  redirect: RedirectRule;
  onSaved: (r: RedirectRule) => void;
  onCancel: () => void;
}) {
  const toast = useToast();
  const [fromPath, setFromPath] = useState(redirect.fromPath);
  const [toPath, setToPath] = useState(redirect.toPath);
  const [type, setType] = useState<RedirectType>(redirect.type);
  const [notes, setNotes] = useState(redirect.notes);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/redirects/${redirect.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromPath, toPath, type, notes }),
      });
      const json = await res.json();
      if (json.success) {
        onSaved(json.data.redirect);
        toast.success("Redirect updated.");
      } else {
        setError(json.message || "Update failed.");
      }
    } catch {
      setError("Network error — could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <tr className="bg-zinc-50">
      <td colSpan={7} className="px-5 py-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_1fr_auto]">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-500">Old URL</label>
            <input value={fromPath} onChange={(e) => setFromPath(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-500">Redirects to</label>
            <input value={toPath} onChange={(e) => setToPath(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-500">Type</label>
            <select value={type} onChange={(e) => setType(e.target.value as RedirectType)} className={inputClass}>
              <option value="301">301</option>
              <option value="302">302</option>
            </select>
          </div>
        </div>
        <div className="mt-3">
          <label className="mb-1 block text-xs font-medium text-zinc-500">Notes</label>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
        </div>
        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-md bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-zinc-300 px-3.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-white"
          >
            Cancel
          </button>
        </div>
      </td>
    </tr>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function RedirectsPage() {
  const toast = useToast();
  const [redirects, setRedirects] = useState<RedirectRule[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, totalHits: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<RedirectStatus | "all">("all");
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ status: statusFilter, limit: "500" });
    if (search.trim()) params.set("search", search.trim());
    const res = await fetch(`/api/redirects?${params}`);
    const json = await res.json();
    if (json.success) {
      setRedirects(json.data.redirects);
      setStats(json.data.stats);
    }
    setLoading(false);
  }, [statusFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleStatus(r: RedirectRule) {
    const nextStatus: RedirectStatus = r.status === "active" ? "inactive" : "active";
    setRedirects((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: nextStatus } : x)));
    const res = await fetch(`/api/redirects/${r.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) load();
    else setStats((s) => (nextStatus === "active" ? { ...s, active: s.active + 1, inactive: s.inactive - 1 } : { ...s, active: s.active - 1, inactive: s.inactive + 1 }));
  }

  async function remove(r: RedirectRule) {
    const ok = await toast.confirm({
      title: "Delete this redirect?",
      message: `"${r.fromPath}" will stop redirecting and start 404ing again. This can't be undone.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;

    const res = await fetch(`/api/redirects/${r.id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.success) {
      setRedirects((prev) => prev.filter((x) => x.id !== r.id));
      toast.success("Redirect deleted.");
    } else {
      toast.error(json.message || "Delete failed.");
    }
  }

  return (
    <div className="px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-zinc-900">Redirects</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Map old WordPress URLs to their new home on this site, so links Google already indexed don&apos;t 404 —
          replaces the old Redirection plugin. New and edited redirects go live within about a minute.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-4">
        <div className="rounded-lg border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">Active redirects</p>
          <p className="mt-1 text-2xl font-semibold text-zinc-900">{stats.active}</p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">Inactive</p>
          <p className="mt-1 text-2xl font-semibold text-zinc-900">{stats.inactive}</p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">Total redirect hits</p>
          <p className="mt-1 text-2xl font-semibold text-zinc-900">{stats.totalHits}</p>
        </div>
      </div>

      <div className="mb-6 space-y-4">
        <AddRedirectForm onCreated={load} />
        <BulkImport onImported={load} />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search old or new URLs…"
          className={`max-w-xs ${inputClass}`}
        />
        <div className="flex gap-2">
          {(["all", "active", "inactive"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === s ? "bg-red-600 text-white" : "border border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-50"
              }`}
            >
              {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-sm text-zinc-400">Loading…</div>
        ) : redirects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-3xl">↪️</p>
            <p className="mt-3 text-sm font-medium text-zinc-500">No redirects yet</p>
            <p className="text-xs text-zinc-400">Add one above, or bulk-import a list of old WordPress URLs.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                <th className="px-5 py-3">Old URL</th>
                <th className="px-5 py-3">Redirects to</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 whitespace-nowrap">Hits</th>
                <th className="px-5 py-3 whitespace-nowrap">Last hit</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {redirects.map((r) => (
                <Fragment key={r.id}>
                  {editingId === r.id ? (
                    <EditRow
                      redirect={r}
                      onCancel={() => setEditingId(null)}
                      onSaved={(updated) => {
                        setRedirects((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
                        setEditingId(null);
                      }}
                    />
                  ) : (
                    <tr className="group transition-colors hover:bg-zinc-50">
                      <td className="px-5 py-4 font-medium text-zinc-800">
                        <code className="text-xs">{r.fromPath}</code>
                        {r.notes && <p className="mt-0.5 text-xs font-normal text-zinc-400">{r.notes}</p>}
                      </td>
                      <td className="px-5 py-4 text-zinc-600">
                        <code className="text-xs break-all">{r.toPath}</code>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                            r.type === "301" ? "bg-blue-50 text-blue-700" : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          {r.type}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => toggleStatus(r)}
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                            r.status === "active"
                              ? "bg-green-100 text-green-700 hover:bg-green-200"
                              : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                          }`}
                        >
                          {r.status === "active" ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-zinc-500">{r.hitCount}</td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-zinc-400">{formatDate(r.lastHitAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            onClick={() => setEditingId(r.id)}
                            className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                            title="Edit"
                          >
                            <EditIcon size={14} />
                          </button>
                          <button
                            onClick={() => remove(r)}
                            className="rounded p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                            title="Delete"
                          >
                            <TrashIcon size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
