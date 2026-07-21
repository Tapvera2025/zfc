"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { BlogPost, BlogStatus, CoreWebVitalsData } from "@/types/admin";
import { ImageUpload } from "@/components/admin/image-upload";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { useToast } from "@/components/admin/toast";
import { siteConfig } from "@/config/site";
import {
  scoreBlogPost,
  plainTextWordCount,
  type SeoAnalysisInput,
  type SeoCategoryResult,
  type SeoScoreResult,
  type OtherPostRef,
} from "@/lib/seo-score";

// ─── Types ────────────────────────────────────────────────────────────────────

type FormData = {
  title:            string;
  slug:             string;
  author:           string;
  excerpt:          string;
  content:          string;
  featuredImage:    string;
  featuredImageAlt: string;
  category:         string;
  tags:             string[];
  status:           BlogStatus;
  publishedAt:      string | null;
  seo: {
    metaTitle:       string;
    metaDescription: string;
    canonicalUrl:    string;
    keywords:        string;
    focusKeyword:    string;
    ogTitle:         string;
    ogDescription:   string;
    ogImage:         string;
    noindex:         boolean;
    nofollow:        boolean;
  };
};

type SaveStatus = "idle" | "saving" | "saved" | "error";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildPayload(form: FormData) {
  return {
    title:            form.title.trim(),
    author:           form.author.trim(),
    excerpt:          form.excerpt.trim(),
    content:          form.content,
    featuredImage:    form.featuredImage.trim() || null,
    featuredImageAlt: form.featuredImageAlt.trim(),
    category:         form.category.trim() || "General",
    tags:             form.tags,
    status:           form.status,
    publishedAt:      form.publishedAt,
    seo: {
      metaTitle:       form.seo.metaTitle.trim(),
      metaDescription: form.seo.metaDescription.trim(),
      canonicalUrl:    form.seo.canonicalUrl.trim(),
      keywords:        form.seo.keywords.split(",").map((k) => k.trim()).filter(Boolean),
      focusKeyword:    form.seo.focusKeyword.trim(),
      ogTitle:         form.seo.ogTitle.trim(),
      ogDescription:   form.seo.ogDescription.trim(),
      ogImage:         form.seo.ogImage.trim() || null,
      noindex:         form.seo.noindex,
      nofollow:        form.seo.nofollow,
    },
  };
}

const EMPTY_FORM: FormData = {
  title:            "",
  slug:             "",
  author:           "",
  excerpt:          "",
  content:          "",
  featuredImage:    "",
  featuredImageAlt: "",
  category:         "",
  tags:             [],
  status:           "draft",
  publishedAt:      null,
  seo: {
    metaTitle:       "",
    metaDescription: "",
    canonicalUrl:    "",
    keywords:        "",
    focusKeyword:    "",
    ogTitle:         "",
    ogDescription:   "",
    ogImage:         "",
    noindex:         false,
    nofollow:        false,
  },
};

function postToForm(post: BlogPost): FormData {
  return {
    title:            post.title,
    slug:             post.slug,
    author:           post.author,
    excerpt:          post.excerpt,
    content:          post.content,
    featuredImage:    post.featuredImage ?? "",
    featuredImageAlt: post.featuredImageAlt,
    category:         post.category,
    tags:             post.tags,
    status:           post.status,
    publishedAt:      post.publishedAt,
    seo: {
      metaTitle:       post.seo.metaTitle,
      metaDescription: post.seo.metaDescription,
      canonicalUrl:    post.seo.canonicalUrl,
      keywords:        post.seo.keywords.join(", "),
      focusKeyword:    post.seo.focusKeyword ?? "",
      ogTitle:         post.seo.ogTitle,
      ogDescription:   post.seo.ogDescription,
      ogImage:         post.seo.ogImage ?? "",
      noindex:         post.seo.noindex,
      nofollow:        post.seo.nofollow,
    },
  };
}

// Adapts the editor's form + the sibling posts fetched for category/tag
// suggestions into the shared engine's input shape, so the score shown here
// (live, as the publisher types) is computed by the exact same 11-category
// logic as the persisted score in src/lib/blog-store.ts.
function toAnalysisInput(form: FormData, otherPosts: OtherPostRef[], coreWebVitals: CoreWebVitalsData | null): SeoAnalysisInput {
  return {
    title:             form.title,
    slug:              form.slug,
    author:            form.author,
    excerpt:           form.excerpt,
    contentHtml:       form.content,
    featuredImage:     form.featuredImage || null,
    featuredImageAlt:  form.featuredImageAlt,
    category:          form.category,
    tags:              form.tags,
    status:            form.status,
    focusKeyword:      form.seo.focusKeyword,
    secondaryKeywords: form.seo.keywords.split(",").map((k) => k.trim()).filter(Boolean),
    seo: {
      metaTitle:       form.seo.metaTitle,
      metaDescription: form.seo.metaDescription,
      canonicalUrl:    form.seo.canonicalUrl,
      ogTitle:         form.seo.ogTitle,
      ogDescription:   form.seo.ogDescription,
      ogImage:         form.seo.ogImage || null,
      noindex:         form.seo.noindex,
      nofollow:        form.seo.nofollow,
    },
    siteUrl: siteConfig.siteUrl,
    otherPosts,
    coreWebVitals,
  };
}

function seoScoreStyle(score: number): { label: string; className: string } {
  if (score >= 80) return { label: "Good",       className: "bg-green-100 text-green-700" };
  if (score >= 50) return { label: "OK",         className: "bg-yellow-100 text-yellow-700" };
  return               { label: "Needs work", className: "bg-red-100 text-red-700" };
}

function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocalValue(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function formatPublishedDisplay(iso: string | null): string {
  if (!iso) return "Immediately";
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
  });
}

// ─── Small shared UI ────────────────────────────────────────────────────────

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-400/20";

function charColor(len: number, warn: number, max: number) {
  if (len > max)  return "text-red-600 font-semibold";
  if (len > warn) return "text-yellow-600";
  return "text-zinc-400";
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-zinc-700">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{hint}</p>}
    </div>
  );
}

// Collapsible box mirroring WordPress's metaboxes — every section is visible
// on one scrollable page, but publishers can collapse ones they don't need.
function Metabox({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-lg border border-zinc-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <span className="text-sm font-semibold text-zinc-900">{title}</span>
        <svg
          width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round"
          className={`shrink-0 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && <div className="border-t border-zinc-100 p-4">{children}</div>}
    </div>
  );
}

function PermalinkRow({ slug, onCommit }: { slug: string; onCommit: (slug: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft]     = useState(slug);

  if (!slug) return null;

  const base = `${siteConfig.siteUrl}/blog`;

  if (editing) {
    return (
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-sm">
        <span className="shrink-0 text-zinc-500">Permalink:</span>
        <span className="text-zinc-400">{base}/</span>
        <input
          value={draft}
          onChange={(e) => setDraft(slugify(e.target.value))}
          className="w-56 rounded border border-zinc-300 px-1.5 py-0.5 text-sm focus:border-red-400 focus:outline-none"
          autoFocus
        />
        <span className="text-zinc-400">/</span>
        <button
          type="button"
          onClick={() => { onCommit(draft || slug); setEditing(false); }}
          className="rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
        >
          OK
        </button>
        <button type="button" onClick={() => { setDraft(slug); setEditing(false); }} className="px-1 text-xs text-zinc-500 hover:text-zinc-800">
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-sm">
      <span className="shrink-0 text-zinc-500">Permalink:</span>
      <a
        href={`/blog/${slug}`}
        target="_blank"
        rel="noopener noreferrer"
        title={`${base}/${slug}/`}
        className="max-w-[420px] truncate text-blue-700 hover:underline"
      >
        {base}/{slug}/
      </a>
      <button
        type="button"
        onClick={() => { setDraft(slug); setEditing(true); }}
        className="text-xs font-medium text-zinc-500 hover:text-red-600"
      >
        Edit
      </button>
    </div>
  );
}

function TagsInput({ value, onChange, suggestions }: { value: string[]; onChange: (tags: string[]) => void; suggestions: string[] }) {
  const [draft, setDraft] = useState("");

  function commit(raw: string) {
    const t = raw.trim();
    if (!t || value.includes(t)) return;
    onChange([...value, t]);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit(draft);
      setDraft("");
    } else if (e.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  const pickable = suggestions.filter((s) => !value.includes(s)).slice(0, 8);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-zinc-300 bg-white p-2 focus-within:border-red-400 focus-within:ring-2 focus-within:ring-red-400/20">
        {value.map((tag) => (
          <span key={tag} className="flex items-center gap-1 rounded bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700">
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="text-zinc-400 hover:text-red-600"
              aria-label={`Remove ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => { if (draft.trim()) { commit(draft); setDraft(""); } }}
          placeholder={value.length ? "" : "Add a tag…"}
          className="min-w-[100px] flex-1 border-0 p-0.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none"
        />
      </div>
      <p className="text-xs text-zinc-400">Press Enter or comma to add a tag.</p>
      {pickable.length > 0 && (
        <div>
          <p className="mb-1 text-xs text-zinc-400">Most used:</p>
          <div className="flex flex-wrap gap-1.5">
            {pickable.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChange([...value, s])}
                className="rounded-full border border-zinc-200 px-2.5 py-1 text-xs text-zinc-600 hover:border-red-300 hover:text-red-600"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatusEditor({ status, onChange }: { status: BlogStatus; onChange: (s: BlogStatus) => void }) {
  const [editing, setEditing] = useState(false);
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  if (!editing) {
    return (
      <p className="text-sm text-zinc-600">
        Status: <span className="font-medium text-zinc-900">{label}</span>{" "}
        <button type="button" onClick={() => setEditing(true)} className="text-xs font-medium text-red-600 hover:underline">
          Edit
        </button>
      </p>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={status}
        onChange={(e) => onChange(e.target.value as BlogStatus)}
        className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm focus:border-red-400 focus:outline-none"
        autoFocus
      >
        <option value="draft">Draft</option>
        <option value="published">Published</option>
        <option value="archived">Archived</option>
      </select>
      <button type="button" onClick={() => setEditing(false)} className="rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700">
        OK
      </button>
    </div>
  );
}

function PublishedAtEditor({ value, onChange }: { value: string | null; onChange: (iso: string | null) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft]     = useState(toDatetimeLocalValue(value));

  if (!editing) {
    return (
      <p className="text-sm text-zinc-600">
        Published: <span className="font-medium text-zinc-900">{formatPublishedDisplay(value)}</span>{" "}
        <button
          type="button"
          onClick={() => { setDraft(toDatetimeLocalValue(value)); setEditing(true); }}
          className="text-xs font-medium text-red-600 hover:underline"
        >
          Edit
        </button>
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <input
        type="datetime-local"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="w-full rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm focus:border-red-400 focus:outline-none"
        autoFocus
      />
      <p className="text-xs text-zinc-400">For backdating or presetting the date — posts don&apos;t auto-publish on a future date.</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => { onChange(fromDatetimeLocalValue(draft)); setEditing(false); }}
          className="rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
        >
          OK
        </button>
        <button type="button" onClick={() => setEditing(false)} className="px-1 text-xs text-zinc-500 hover:text-zinc-800">
          Cancel
        </button>
      </div>
    </div>
  );
}

function SeoScoreBadge({ score }: { score: number }) {
  const { label, className } = seoScoreStyle(score);
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>
      {label} · {score}/100
    </span>
  );
}

function GooglePreview({ title, description, url, image }: { title: string; description: string; url: string; image: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4">
      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-zinc-500">Google preview</p>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-zinc-600">
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-[8px] font-bold text-zinc-500">Z</span>
            <span>ZF Canada</span>
          </div>
          <p className="truncate text-xs text-zinc-500">{url || `${siteConfig.siteUrl}/blog/your-post-slug`}</p>
          <p className="truncate text-[17px] leading-snug text-blue-700">{title || "Post title"}</p>
          <p className="line-clamp-2 text-sm leading-relaxed text-zinc-600">{description || "Meta description will appear here…"}</p>
        </div>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element -- small admin-only preview thumbnail
          <img src={image} alt="" className="h-16 w-16 shrink-0 rounded object-cover" />
        )}
      </div>
    </div>
  );
}

// Per-category row inside the score breakdown — collapsed to a labeled bar
// by default, expands to show every individual check with its own message.
// This is what replaces the old flat "SEO warnings" list: instead of a
// handful of hardcoded checks, every category from the scoring engine is
// visible with the exact reasoning behind its score.
function CategoryBar({ cat }: { cat: SeoCategoryResult }) {
  const [open, setOpen] = useState(false);
  const barColor  = cat.score >= 80 ? "bg-green-500" : cat.score >= 45 ? "bg-yellow-500" : "bg-red-500";
  const textColor = cat.score >= 80 ? "text-green-700" : cat.score >= 45 ? "text-yellow-700" : "text-red-700";
  const failCount = cat.checks.filter((c) => c.status !== "pass").length;

  return (
    <div className="border-b border-zinc-100 last:border-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 py-2.5 text-left"
      >
        <span className="w-44 shrink-0 truncate text-sm text-zinc-700">{cat.label}</span>
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
          <span className={`block h-full rounded-full ${barColor}`} style={{ width: `${cat.score}%` }} />
        </span>
        <span className={`w-8 shrink-0 text-right text-xs font-semibold ${textColor}`}>{cat.score}</span>
        <span className="w-16 shrink-0 text-right text-[11px] text-zinc-400">
          {failCount === 0 ? "All good" : `${failCount} to fix`}
        </span>
        <svg
          width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round"
          className={`shrink-0 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <ul className="space-y-1.5 pb-3 pl-2">
          {cat.checks.map((c) => (
            <li key={c.id} className="flex items-start gap-2 text-xs">
              <span
                className={
                  c.status === "pass" ? "text-green-600" : c.status === "warn" ? "text-yellow-600" : "text-red-600"
                }
              >
                {c.status === "pass" ? "✓" : c.status === "warn" ? "!" : "✕"}
              </span>
              <span className="text-zinc-600">
                <span className="font-medium text-zinc-700">{c.label}:</span> {c.message}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Full breakdown, replacing the old single opaque score: every one of the
// 11 measurable categories from the spec, each expandable into its
// individual checks so a publisher knows exactly what to fix and why.
function SeoScoreBreakdown({ result }: { result: SeoScoreResult }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-zinc-100 p-4">
        <div>
          <p className="text-sm font-semibold text-zinc-900">SEO score breakdown</p>
          <p className="mt-0.5 text-xs text-zinc-400">Click a category to see exactly what&apos;s driving its score.</p>
        </div>
        <SeoScoreBadge score={result.overall} />
      </div>
      <div className="px-4">
        {result.categories.map((cat) => (
          <CategoryBar key={cat.key} cat={cat} />
        ))}
      </div>
      {result.notScored.length > 0 && (
        <div className="border-t border-zinc-100 p-4">
          <p className="text-xs font-medium text-zinc-400">Not included in the score</p>
          {result.notScored.map((n) => (
            <p key={n.key} className="mt-1 text-xs text-zinc-400">
              <span className="font-medium text-zinc-500">{n.label}:</span> {n.reason}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

// Real Core Web Vitals (Google PageSpeed Insights), fetched on demand since
// it needs a live published URL and takes several seconds — not something
// to run on every keystroke or even every save.
function PerformanceBox({
  postId,
  published,
  coreWebVitals,
  onChecked,
}: {
  postId?: string;
  published: boolean;
  coreWebVitals: CoreWebVitalsData | null;
  onChecked: (data: CoreWebVitalsData) => void;
}) {
  const [checking, setChecking] = useState(false);
  const [err, setErr] = useState("");
  const toast = useToast();

  async function run() {
    if (!postId) return;
    setChecking(true);
    setErr("");
    try {
      const res  = await fetch(`/api/blog/${postId}/pagespeed`, { method: "POST" });
      const json = await res.json();
      if (json.success) {
        onChecked(json.data.coreWebVitals);
        toast.success("Core Web Vitals updated.");
      } else {
        setErr(json.message || "Check failed.");
      }
    } catch {
      setErr("Network error — could not reach PageSpeed.");
    } finally {
      setChecking(false);
    }
  }

  if (!published) {
    return <p className="text-xs text-zinc-400">Publish this post to run a live Core Web Vitals check.</p>;
  }

  return (
    <div className="space-y-3">
      {coreWebVitals?.checkedAt ? (
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-md bg-zinc-50 py-2">
            <p className="text-sm font-semibold text-zinc-900">{coreWebVitals.lcp ?? "—"}s</p>
            <p className="text-[10px] uppercase tracking-wide text-zinc-400">LCP</p>
          </div>
          <div className="rounded-md bg-zinc-50 py-2">
            <p className="text-sm font-semibold text-zinc-900">{coreWebVitals.cls ?? "—"}</p>
            <p className="text-[10px] uppercase tracking-wide text-zinc-400">CLS</p>
          </div>
          <div className="rounded-md bg-zinc-50 py-2">
            <p className="text-sm font-semibold text-zinc-900">{coreWebVitals.inp ?? "—"}ms</p>
            <p className="text-[10px] uppercase tracking-wide text-zinc-400">INP</p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-zinc-400">Not checked yet.</p>
      )}
      {coreWebVitals?.checkedAt && (
        <p className="text-[11px] text-zinc-400">Checked {new Date(coreWebVitals.checkedAt).toLocaleString()}</p>
      )}
      {err && <p className="text-xs text-red-600">{err}</p>}
      <button
        type="button"
        onClick={run}
        disabled={checking}
        className="w-full rounded-md border border-zinc-300 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
      >
        {checking ? "Checking… (~15s)" : "Run Core Web Vitals check"}
      </button>
    </div>
  );
}

// ─── Main editor ──────────────────────────────────────────────────────────────

export function BlogEditor({ postId }: { postId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(postId);

  const [form, setForm]             = useState<FormData>(EMPTY_FORM);
  const [loading, setLoading]       = useState(isEdit);
  const [saving, setSaving]         = useState(false);
  const [deleting, setDeleting]     = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [lastSaved, setLastSaved]   = useState<Date | null>(null);
  const [error, setError]           = useState("");
  const [slugManual, setSlugManual] = useState(false);
  const [seoSubTab, setSeoSubTab]   = useState<"search" | "social">("search");
  // Every other post, fetched once — powers the category/tag suggestion
  // chips AND the SEO engine's sitewide-uniqueness/orphan-link checks.
  const [allPosts, setAllPosts]         = useState<BlogPost[]>([]);
  const [coreWebVitals, setCoreWebVitals] = useState<CoreWebVitalsData | null>(null);
  const toast = useToast();

  const hasUnsaved      = useRef(false);
  const autoSaveRef     = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Track whether the user has manually edited these SEO fields.
  // While locked=false we mirror them from title/excerpt/slug automatically.
  const metaTitleLocked = useRef(false);
  const metaDescLocked  = useRef(false);
  const canonicalLocked = useRef(false);

  // ── Load existing post ──────────────────────────────────────────────────────

  useEffect(() => {
    if (!postId) return;
    fetch(`/api/blog/${postId}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          setForm(postToForm(j.data.post));
          setCoreWebVitals(j.data.post.coreWebVitals ?? null);
          // Lock auto-population for existing posts — fields already have real values.
          setSlugManual(true);
          metaTitleLocked.current = true;
          metaDescLocked.current  = true;
          canonicalLocked.current = true;
        } else {
          setError("Post not found.");
        }
      })
      .catch(() => setError("Failed to load post."))
      .finally(() => setLoading(false));
  }, [postId]);

  // ── All other posts — category/tag suggestion chips + SEO engine input ─────

  useEffect(() => {
    fetch("/api/blog?status=all&limit=200")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setAllPosts(j.data.posts as BlogPost[]);
      })
      .catch(() => {});
  }, []);

  const existingCategories = useMemo(
    () => [...new Set(allPosts.map((p) => p.category).filter(Boolean))].sort(),
    [allPosts]
  );

  const existingTags = useMemo(() => {
    const counts = new Map<string, number>();
    allPosts.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
  }, [allPosts]);

  // Sibling posts for the SEO engine's uniqueness/orphan checks — excludes
  // the post currently being edited so it's never compared against itself.
  const otherPostRefs = useMemo<OtherPostRef[]>(
    () =>
      allPosts
        .filter((p) => p.id !== postId)
        .map((p) => ({
          slug: p.slug,
          metaTitle: p.seo.metaTitle,
          metaDescription: p.seo.metaDescription,
          contentHtml: p.content,
        })),
    [allPosts, postId]
  );

  const seoResult = useMemo<SeoScoreResult>(
    () => scoreBlogPost(toAnalysisInput(form, otherPostRefs, coreWebVitals)),
    [form, otherPostRefs, coreWebVitals]
  );

  // Don't show a scored breakdown for a post that's still essentially
  // blank — with nothing written, most checks have nothing to evaluate,
  // and treating "nothing to check" as "passing" produced a misleadingly
  // decent-looking number for an empty page. Below this bar we show a
  // plain "start writing" placeholder instead of a number.
  const hasEnoughContentToScore = form.title.trim().length > 0 || plainTextWordCount(form.content) >= 5;

  // ── Auto-slug + auto-canonical from title (new posts only) ─────────────────

  useEffect(() => {
    if (isEdit || slugManual) return;
    const newSlug = slugify(form.title);
    setForm((f) => ({
      ...f,
      slug: newSlug,
      seo: {
        ...f.seo,
        canonicalUrl: canonicalLocked.current
          ? f.seo.canonicalUrl
          : newSlug ? `${siteConfig.siteUrl}/blog/${newSlug}` : "",
      },
    }));
  }, [form.title, isEdit, slugManual]);

  // ── Save ────────────────────────────────────────────────────────────────────

  // statusOverride lets sidebar buttons pass the intended status without waiting
  // for the React state update to commit (avoids the setField → save race).
  const save = useCallback(async (notify = false, statusOverride?: BlogStatus) => {
    if (!form.title.trim())   { setError("Title is required."); return; }
    if (!form.author.trim())  { setError("Author is required."); return; }
    if (!form.excerpt.trim()) { setError("Excerpt is required."); return; }
    setError("");
    setSaving(true);
    setSaveStatus("saving");

    try {
      const payload = buildPayload({
        ...form,
        status: statusOverride ?? form.status,
      });

      const res = isEdit
        ? await fetch(`/api/blog/${postId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/blog", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      const json = await res.json();

      if (json.success) {
        hasUnsaved.current = false;
        setSaveStatus("saved");
        setLastSaved(new Date());
        if (statusOverride) {
          setForm((f) => ({ ...f, status: statusOverride }));
        }
        if (json.data?.post?.publishedAt) {
          setForm((f) => ({ ...f, publishedAt: json.data.post.publishedAt }));
        }
        if (statusOverride === "published") {
          toast.success("Blog post published successfully!");
          setTimeout(() => router.push("/admin/blog"), 1500);
        } else if (notify && !isEdit) {
          router.push(`/admin/blog/${json.data.post.id}/edit`);
        }
      } else {
        setSaveStatus("error");
        setError(json.message || "Save failed.");
      }
    } catch {
      setSaveStatus("error");
      setError("Network error — could not save.");
    } finally {
      setSaving(false);
    }
  }, [form, isEdit, postId, router, toast]);

  // ── Auto-save in edit mode ──────────────────────────────────────────────────

  useEffect(() => {
    if (!isEdit || loading) return;
    if (!hasUnsaved.current) return;
    if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
    autoSaveRef.current = setTimeout(() => save(), 2000);
    return () => { if (autoSaveRef.current) clearTimeout(autoSaveRef.current); };
  }, [form, isEdit, loading, save]);

  // ── Delete ──────────────────────────────────────────────────────────────────

  async function handleDelete() {
    if (!postId) return;
    const ok = await toast.confirm({
      title: "Move to trash?",
      message: `“${form.title || "This post"}” will be permanently deleted. This can't be undone.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;

    setDeleting(true);
    try {
      const res  = await fetch(`/api/blog/${postId}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        toast.success("Post moved to trash.");
        router.push("/admin/blog");
      } else {
        toast.error(json.message || "Delete failed.");
        setDeleting(false);
      }
    } catch {
      toast.error("Network error — could not delete.");
      setDeleting(false);
    }
  }

  // ── Field helpers ───────────────────────────────────────────────────────────

  function setField<K extends keyof FormData>(key: K, value: FormData[K]) {
    hasUnsaved.current = true;
    setForm((f) => ({ ...f, [key]: value }));
  }

  function setSeoField<K extends keyof FormData["seo"]>(key: K, value: FormData["seo"][K]) {
    hasUnsaved.current = true;
    setForm((f) => ({ ...f, seo: { ...f.seo, [key]: value } }));
  }

  // Title → auto-mirrors to meta title (until user edits it) and OG title (if blank).
  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    hasUnsaved.current = true;
    setForm((f) => ({
      ...f,
      title: val,
      seo: {
        ...f.seo,
        metaTitle: metaTitleLocked.current ? f.seo.metaTitle : val,
        ogTitle:   f.seo.ogTitle           ? f.seo.ogTitle   : val,
      },
    }));
  }

  // Excerpt → auto-mirrors to meta description (until user edits it).
  function handleExcerptChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    hasUnsaved.current = true;
    setForm((f) => ({
      ...f,
      excerpt: val,
      seo: {
        ...f.seo,
        metaDescription: metaDescLocked.current
          ? f.seo.metaDescription
          : val.slice(0, 160),
      },
    }));
  }

  // Permalink "OK" → auto-mirrors to canonical URL (until user edits it).
  function commitSlug(newSlugRaw: string) {
    setSlugManual(true);
    const newSlug = slugify(newSlugRaw);
    hasUnsaved.current = true;
    setForm((f) => ({
      ...f,
      slug: newSlug,
      seo: {
        ...f.seo,
        canonicalUrl: canonicalLocked.current
          ? f.seo.canonicalUrl
          : newSlug ? `${siteConfig.siteUrl}/blog/${newSlug}` : "",
      },
    }));
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-zinc-400">
        Loading post…
      </div>
    );
  }

  return (
    <div className="px-8 py-8">
      {/* Toast rendering now lives in the shared <ToastProvider> (see
          src/app/admin/(cms)/layout.tsx) — toast.success()/error() above
          push into that global stack instead of local state here. */}

      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <Link href="/admin/blog" className="hover:text-zinc-800">Blog</Link>
            <span>/</span>
            <span>{isEdit ? "Edit post" : "New post"}</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-900">
            {isEdit ? (form.title || "Edit post") : "Create blog post"}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {saveStatus === "saving" && <span className="text-xs text-zinc-400">Saving…</span>}
          {saveStatus === "saved" && lastSaved && (
            <span className="text-xs text-zinc-400">
              Saved {lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
          {saveStatus === "error" && <span className="text-xs text-red-600">Save failed</span>}

          <Link
            href="/admin/blog"
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={() => save(true)}
            disabled={saving}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving…" : isEdit ? "Save" : "Create post"}
          </button>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Two-column layout, WordPress-style: everything in the main column
          flows vertically on one page — no tabs to click between — with a
          persistent sidebar of collapsible boxes alongside. */}
      <div className="flex items-start gap-6">
        {/* Main column */}
        <div className="min-w-0 flex-1 space-y-6">

          {/* ── Title, permalink, author, excerpt, content ── */}
          <div className="rounded-lg border border-zinc-200 bg-white p-6">
            <input
              type="text"
              value={form.title}
              onChange={handleTitleChange}
              placeholder="Post title"
              className="w-full border-0 p-0 text-2xl font-semibold text-zinc-900 placeholder-zinc-300 focus:outline-none focus:ring-0"
              autoFocus
            />
            <PermalinkRow slug={form.slug} onCommit={commitSlug} />

            <div className="mt-6 space-y-5 border-t border-zinc-100 pt-6">
              <Field label="Author *">
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => setField("author", e.target.value)}
                  placeholder="Author name"
                  className={inputClass}
                />
              </Field>

              <Field label="Excerpt *" hint="Also used as the meta description if you haven't set one.">
                <textarea
                  value={form.excerpt}
                  onChange={handleExcerptChange}
                  rows={3}
                  maxLength={300}
                  placeholder="Short description shown in listings and search results"
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-zinc-400">{form.excerpt.length}/300 characters</p>
              </Field>

              <Field label="Content *">
                <RichTextEditor
                  value={form.content}
                  onChange={(html) => setField("content", html)}
                />
              </Field>
            </div>
          </div>

          {/* ── SEO score breakdown — every scored category, not just a
                single number (see src/lib/seo-score.ts for the full
                11-category weighted engine) ── */}
          {hasEnoughContentToScore ? (
            <SeoScoreBreakdown result={seoResult} />
          ) : (
            <div className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center">
              <p className="text-sm font-medium text-zinc-600">SEO analysis will appear here</p>
              <p className="mt-1 text-xs text-zinc-400">Add a title and start writing — the score updates live as you go.</p>
            </div>
          )}

          {/* ── SEO & Social — grouped like Yoast's panel, with sub-tabs
                instead of one long flat list ── */}
          <div className="rounded-lg border border-zinc-200 bg-white">
            <div className="flex items-center justify-between gap-4 border-b border-zinc-200 p-6">
              <div>
                <h2 className="text-base font-semibold text-zinc-900">SEO &amp; Social</h2>
                <p className="mt-0.5 text-xs text-zinc-400">Controls how this post appears in search results and social shares.</p>
              </div>
              {hasEnoughContentToScore ? (
                <SeoScoreBadge score={seoResult.overall} />
              ) : (
                <span className="shrink-0 text-xs text-zinc-400">Not scored yet</span>
              )}
            </div>

            <div className="flex gap-1 border-b border-zinc-200 px-6">
              {(["search", "social"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSeoSubTab(t)}
                  className={`rounded-t-md px-3 py-2.5 text-sm font-medium transition border-b-2 -mb-px ${
                    seoSubTab === t
                      ? "border-red-600 text-red-600"
                      : "border-transparent text-zinc-500 hover:text-zinc-800"
                  }`}
                >
                  {t === "search" ? "Search Appearance" : "Social Sharing"}
                </button>
              ))}
            </div>

            <div className="p-6">
              {seoSubTab === "search" ? (
                <div className="space-y-5">
                  <div className="rounded-md border border-red-100 bg-red-50/60 p-4">
                    <Field label="Focus keyword" hint="The single main phrase this post targets — drives the Keyword Optimization score below (placement in title, H1, opening/closing paragraphs, an H2, the meta description, and the URL).">
                      <input
                        type="text"
                        value={form.seo.focusKeyword}
                        onChange={(e) => setSeoField("focusKeyword", e.target.value)}
                        placeholder="e.g. immigration consultant Ontario"
                        className={inputClass}
                      />
                    </Field>
                  </div>

                  <Field label="Meta title">
                    <input
                      type="text"
                      value={form.seo.metaTitle}
                      onChange={(e) => {
                        metaTitleLocked.current = true;
                        setSeoField("metaTitle", e.target.value);
                      }}
                      placeholder="Defaults to post title"
                      className={inputClass}
                    />
                    <p className={`mt-1 text-xs ${charColor(form.seo.metaTitle.length, 50, 60)}`}>
                      {form.seo.metaTitle.length}/60 characters
                      {form.seo.metaTitle.length > 60 ? " — too long" : ""}
                    </p>
                  </Field>

                  <Field label="Meta description">
                    <textarea
                      value={form.seo.metaDescription}
                      onChange={(e) => {
                        metaDescLocked.current = true;
                        setSeoField("metaDescription", e.target.value);
                      }}
                      rows={3}
                      placeholder="Defaults to excerpt"
                      className={inputClass}
                    />
                    <p className={`mt-1 text-xs ${charColor(form.seo.metaDescription.length, 140, 160)}`}>
                      {form.seo.metaDescription.length}/160 characters
                      {form.seo.metaDescription.length > 160 ? " — too long" : ""}
                    </p>
                  </Field>

                  <GooglePreview
                    title={form.seo.metaTitle || form.title}
                    description={form.seo.metaDescription || form.excerpt}
                    url={form.seo.canonicalUrl || `${siteConfig.siteUrl}/blog/${form.slug}`}
                    image={form.featuredImage}
                  />

                  <Field label="Canonical URL">
                    <input
                      type="url"
                      value={form.seo.canonicalUrl}
                      onChange={(e) => {
                        canonicalLocked.current = true;
                        setSeoField("canonicalUrl", e.target.value);
                      }}
                      placeholder="Auto-filled from slug"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Secondary keywords" hint="Comma-separated — supporting phrases related to the focus keyword. Also used as meta keywords.">
                    <input
                      type="text"
                      value={form.seo.keywords}
                      onChange={(e) => setSeoField("keywords", e.target.value)}
                      placeholder="permanent residence, work permit, study permit"
                      className={inputClass}
                    />
                  </Field>

                  <div className="space-y-3 border-t border-zinc-100 pt-5">
                    <p className="text-sm font-medium text-zinc-700">Indexing</p>
                    {(["noindex", "nofollow"] as const).map((key) => (
                      <label key={key} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.seo[key]}
                          onChange={(e) => setSeoField(key, e.target.checked)}
                          className="h-4 w-4 rounded border-zinc-300 text-red-600 focus:ring-red-500"
                        />
                        <span className="text-sm text-zinc-700">
                          {key === "noindex"
                            ? "noindex — exclude from search engines"
                            : "nofollow — don't follow links on this page"}
                        </span>
                      </label>
                    ))}
                    <p className="text-xs leading-relaxed text-zinc-400">
                      These now correctly reach the page&apos;s robots meta tag. Note: the whole site is currently
                      under a temporary sitewide noindex while it&apos;s being finished, which overrides this
                      per-post setting until that&apos;s lifted — see the comment in blog/[slug]/page.tsx.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Field label="OG title">
                    <input
                      type="text"
                      value={form.seo.ogTitle}
                      onChange={(e) => setSeoField("ogTitle", e.target.value)}
                      placeholder="Defaults to post title"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="OG description">
                    <textarea
                      value={form.seo.ogDescription}
                      onChange={(e) => setSeoField("ogDescription", e.target.value)}
                      rows={2}
                      placeholder="Description for social sharing"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="OG image" hint="1200×630 recommended for social sharing — shown when this post is shared on Facebook, LinkedIn, etc.">
                    <ImageUpload
                      value={form.seo.ogImage}
                      onChange={(url) => setSeoField("ogImage", url)}
                      folder="blog/og"
                      aspectHint="1200×630"
                    />
                  </Field>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar — sticky so it stays reachable while scrolling the page. */}
        <div className="w-72 shrink-0 space-y-4 sticky top-6 self-start">
          <Metabox title="Publish">
            <div className="space-y-4">
              {isEdit && form.status === "published" && form.slug && (
                <a
                  href={`/blog/${form.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-md border border-zinc-300 px-3 py-2 text-center text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
                >
                  View post ↗
                </a>
              )}

              <div className="space-y-2">
                <StatusEditor status={form.status} onChange={(s) => setField("status", s)} />
                <PublishedAtEditor value={form.publishedAt} onChange={(iso) => setField("publishedAt", iso)} />
                <div className="flex items-center gap-1.5 text-sm text-zinc-600">
                  SEO score:{" "}
                  {hasEnoughContentToScore ? (
                    <SeoScoreBadge score={seoResult.overall} />
                  ) : (
                    <span className="text-xs text-zinc-400">Not scored yet</span>
                  )}
                </div>
              </div>

              <div className="space-y-2 border-t border-zinc-100 pt-4">
                <button
                  type="button"
                  onClick={() => save(true, "draft")}
                  disabled={saving}
                  className="w-full rounded-md border border-zinc-300 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
                >
                  Save as draft
                </button>
                <button
                  type="button"
                  onClick={() => save(true, "published")}
                  disabled={saving}
                  className="w-full rounded-md bg-red-600 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {form.status === "published" ? "Update & keep published" : "Publish"}
                </button>
              </div>

              {isEdit && (
                <div className="border-t border-zinc-100 pt-3">
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
                  >
                    {deleting ? "Deleting…" : "Move to trash"}
                  </button>
                </div>
              )}
            </div>
          </Metabox>

          <Metabox title="Performance" defaultOpen={false}>
            <PerformanceBox
              postId={postId}
              published={form.status === "published"}
              coreWebVitals={coreWebVitals}
              onChecked={setCoreWebVitals}
            />
          </Metabox>

          <Metabox title="Featured Image">
            <div className="space-y-4">
              <ImageUpload
                value={form.featuredImage}
                onChange={(url) => setField("featuredImage", url)}
                folder="blog/featured"
                aspectHint="16:9 recommended"
              />
              <Field label="Alt text">
                <input
                  type="text"
                  value={form.featuredImageAlt}
                  onChange={(e) => setField("featuredImageAlt", e.target.value)}
                  placeholder="Descriptive alt text for accessibility and SEO"
                  className={inputClass}
                />
              </Field>
              <p className="text-xs leading-relaxed text-zinc-400">
                Shown on blog cards and the article header. Separate from the Open Graph image (Social Sharing tab), which is only used for social link previews.
              </p>
            </div>
          </Metabox>

          <Metabox title="Category">
            <div className="space-y-3">
              <input
                type="text"
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
                placeholder="e.g. Education, Personal Finance"
                className={inputClass}
              />
              {existingCategories.filter((c) => c !== form.category).length > 0 && (
                <div>
                  <p className="mb-1 text-xs text-zinc-400">Existing categories:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {existingCategories.filter((c) => c !== form.category).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setField("category", c)}
                        className="rounded-full border border-zinc-200 px-2.5 py-1 text-xs text-zinc-600 hover:border-red-300 hover:text-red-600"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Metabox>

          <Metabox title="Tags">
            <TagsInput
              value={form.tags}
              onChange={(tags) => setField("tags", tags)}
              suggestions={existingTags}
            />
          </Metabox>
        </div>
      </div>
    </div>
  );
}
