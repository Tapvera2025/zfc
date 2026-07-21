/**
 * Shared SEO scoring engine for blog posts.
 *
 * Isomorphic on purpose: no Node/Mongo/DOM APIs, so it can run both
 * server-side (src/lib/blog-store.ts, computing the persisted seoScore) and
 * client-side (src/components/admin/blog-editor.tsx, live-scoring as the
 * publisher types). Both call scoreBlogPost() with equivalent input so the
 * number a publisher sees while editing matches what gets saved.
 *
 * Coverage — 11 categories, weighted, real computation only:
 *   Metadata (15) · Headings (10) · Keyword Optimization (15) ·
 *   Content Quality (15) · Readability (10) · Internal Linking (10) ·
 *   External Linking (5) · Image SEO (10) · Schema (5) · Technical SEO (5,
 *   including real on-demand Core Web Vitals via Google PageSpeed) ·
 *   User Experience (5).
 *
 * Deliberately NOT scored (would require paid/external infra we don't have
 * wired up, or content we can't verify from the post's own data):
 *   - "AI Content Quality" (semantic depth / E-E-A-T) — needs an LLM call.
 *   - External link "authority" — needs a paid Moz/Ahrefs-style API.
 *   - Live broken-link checking — would mean an HTTP request per link per
 *     score computation; too slow/costly to run on every keystroke.
 * These are excluded rather than faked; their weight is redistributed across
 * the categories above (see scoreBlogPost's normalization).
 */

import type { CoreWebVitalsData } from "@/types/admin";

// ─────────────────────────── Public types ──────────────────────────────────

export type CheckStatus = "pass" | "warn" | "fail";

export interface SeoCheck {
  id: string;
  label: string;
  status: CheckStatus;
  score: number; // 0-100
  message: string;
}

export interface SeoCategoryResult {
  key: string;
  label: string;
  weight: number; // out of the sum of all included categories' weights
  score: number;  // 0-100, average of this category's checks
  checks: SeoCheck[];
}

export interface SeoNotScored {
  key: string;
  label: string;
  reason: string;
}

export interface SeoScoreResult {
  overall: number; // 0-100
  categories: SeoCategoryResult[];
  notScored: SeoNotScored[];
}

/** A lightweight reference to another post, used for uniqueness/orphan
 *  checks. Callers must exclude the post being scored from this list. */
export interface OtherPostRef {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  contentHtml: string;
}

export interface SeoAnalysisInput {
  title: string;
  slug: string;
  author: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string | null;
  featuredImageAlt: string;
  category: string;
  tags: string[];
  status: "draft" | "published" | "archived";
  focusKeyword: string;
  secondaryKeywords: string[]; // reuses seo.keywords — "secondary" keywords
  seo: {
    metaTitle: string;
    metaDescription: string;
    canonicalUrl: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string | null;
    noindex: boolean;
    nofollow: boolean;
  };
  siteUrl: string;
  otherPosts?: OtherPostRef[];
  coreWebVitals?: CoreWebVitalsData | null;
}

// ─────────────────────────── Small utilities ───────────────────────────────

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function slugifyLocal(text: string): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Ideal-range scoring with graceful falloff outside [idealMin, idealMax],
 *  reaching 0 once `tolerance` past either edge. Used for lengths/averages
 *  where "too short" and "too long" both matter but shouldn't hard-fail. */
function bandScore(value: number, idealMin: number, idealMax: number, tolerance: number): number {
  if (value >= idealMin && value <= idealMax) return 100;
  if (value < idealMin) {
    const lo = Math.max(0, idealMin - tolerance);
    const span = idealMin - lo;
    if (span <= 0) return value >= idealMin ? 100 : 0;
    return Math.round(clamp((value - lo) / span, 0, 1) * 100);
  }
  const hi = idealMax + tolerance;
  const span = hi - idealMax;
  if (span <= 0) return value <= idealMax ? 100 : 0;
  return Math.round(clamp((hi - value) / span, 0, 1) * 100);
}

/** Word-count quality curve, loosely following the spec's worked examples
 *  (~250w -> ~40, ~800w -> ~80, ~1500w -> ~95). */
function wordCountScore(n: number): number {
  if (n <= 0) return 0;
  const points: [number, number][] = [
    [0, 0], [150, 25], [300, 45], [600, 70], [900, 85], [1200, 93], [1800, 100],
  ];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if (n <= x1) return Math.round(y0 + (y1 - y0) * ((n - x0) / (x1 - x0)));
  }
  return 100;
}

function statusFromScore(score: number): CheckStatus {
  if (score >= 80) return "pass";
  if (score >= 45) return "warn";
  return "fail";
}

function makeCheck(id: string, label: string, score: number, message: string): SeoCheck {
  const s = Math.round(clamp(score, 0, 100));
  return { id, label, score: s, status: statusFromScore(s), message };
}

function boolCheck(id: string, label: string, ok: boolean, passMsg: string, failMsg: string): SeoCheck {
  return { id, label, score: ok ? 100 : 0, status: ok ? "pass" : "fail", message: ok ? passMsg : failMsg };
}

function buildCategory(key: string, label: string, weight: number, checks: SeoCheck[]): SeoCategoryResult {
  // Defensive only — every category always pushes at least one
  // unconditional check, so this shouldn't be reachable in practice. If it
  // ever is, 0 (not 100) is the honest read: no checks ran, nothing was
  // verified, so it shouldn't score as a pass.
  const score = checks.length ? Math.round(checks.reduce((s, c) => s + c.score, 0) / checks.length) : 0;
  return { key, label, weight, score, checks };
}

function occurrences(haystack: string, needle: string): number {
  const n = needle.trim();
  if (!n) return 0;
  const re = new RegExp(escapeRegExp(n), "gi");
  return (haystack.match(re) || []).length;
}

// ─────────────────────────── HTML/text parsing ─────────────────────────────
// Regex-based on purpose — this needs to run in the browser with zero
// dependencies, so no real DOM parser (jsdom etc.) is available client-side.
// Tiptap produces clean, well-formed HTML, so this is reliable in practice.

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(html: string, tag: string): string[] {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) out.push(stripHtml(m[1]));
  return out;
}

function extractHeadings(html: string): { level: number; text: string }[] {
  const re = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
  const out: { level: number; text: string }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) out.push({ level: Number(m[1]), text: stripHtml(m[2]) });
  return out;
}

function extractLinks(html: string): { href: string; text: string; rel: string }[] {
  const re = /<a\s+([^>]*href=["']([^"']*)["'][^>]*)>([\s\S]*?)<\/a>/gi;
  const out: { href: string; text: string; rel: string }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const attrs = m[1];
    const relMatch = /rel=["']([^"']*)["']/i.exec(attrs);
    out.push({ href: m[2], text: stripHtml(m[3]), rel: relMatch ? relMatch[1] : "" });
  }
  return out;
}

function extractImages(html: string): { src: string; alt: string; hasWidth: boolean; hasHeight: boolean; lazy: boolean }[] {
  const re = /<img\s+([^>]*)>/gi;
  const out: { src: string; alt: string; hasWidth: boolean; hasHeight: boolean; lazy: boolean }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const attrs = m[1];
    const srcMatch = /src=["']([^"']*)["']/i.exec(attrs);
    const altMatch = /alt=["']([^"']*)["']/i.exec(attrs);
    out.push({
      src: srcMatch ? srcMatch[1] : "",
      alt: altMatch ? altMatch[1] : "",
      hasWidth: /\bwidth=/i.test(attrs),
      hasHeight: /\bheight=/i.test(attrs),
      lazy: /loading=["']lazy["']/i.test(attrs),
    });
  }
  return out;
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function splitSentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
}

function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  const matches = w.match(/[aeiouy]+/g);
  let count = matches ? matches.length : 1;
  if (w.endsWith("e") && count > 1) count--;
  return Math.max(1, count);
}

/** Standard Flesch Reading Ease formula. Heuristic syllable counting, same
 *  approach used by most JS readability tools (no dictionary lookup). */
function fleschReadingEase(text: string): number {
  const sentences = splitSentences(text);
  const words = text.split(/\s+/).filter(Boolean);
  if (sentences.length === 0 || words.length === 0) return 0;
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const score = 206.835 - 1.015 * (words.length / sentences.length) - 84.6 * (syllables / words.length);
  return Math.round(clamp(score, 0, 100));
}

// Heuristic: "be"-verb immediately followed by a past-participle-shaped word.
// Imperfect (English is messy) but a reasonable, dependency-free proxy.
const PASSIVE_RE = /\b(am|is|are|was|were|be|been|being)\b\s+(\w+ed|\w+en)\b/gi;
function passiveVoiceRatio(sentences: string[]): number {
  if (!sentences.length) return 0;
  const passiveCount = sentences.filter((s) => {
    PASSIVE_RE.lastIndex = 0;
    return PASSIVE_RE.test(s);
  }).length;
  return passiveCount / sentences.length;
}

const TRANSITION_WORDS = [
  "however", "therefore", "moreover", "furthermore", "in addition", "for example",
  "for instance", "as a result", "consequently", "meanwhile", "in contrast",
  "similarly", "in fact", "specifically", "in other words", "on the other hand",
  "additionally", "besides", "finally", "in summary", "in conclusion", "overall",
  "because", "since", "thus", "for this reason", "as well",
];
function countTransitionWords(text: string): number {
  const lower = text.toLowerCase();
  return TRANSITION_WORDS.reduce((sum, w) => sum + occurrences(lower, w), 0);
}

const ACTION_PHRASES = [
  "learn", "discover", "get", "find out", "book", "contact", "start", "read",
  "explore", "see how", "download", "call", "schedule", "apply", "check", "browse",
];

const STOP_WORDS = new Set([
  "a", "an", "the", "of", "for", "to", "in", "on", "and", "or", "is", "are",
  "how", "do", "does", "with", "at", "by", "this", "that",
]);

function maxConsecutiveLongSentences(sentences: string[], threshold: number): number {
  let max = 0, cur = 0;
  for (const s of sentences) {
    if (countWords(s) > threshold) { cur++; max = Math.max(max, cur); } else cur = 0;
  }
  return max;
}

function safeHost(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}

function isInternalHref(href: string, siteHost: string): boolean {
  if (!href) return false;
  if (href.startsWith("/") || href.startsWith("#")) return true;
  try {
    return new URL(href).hostname.replace(/^www\./, "") === siteHost;
  } catch {
    return false;
  }
}

/** Words-per-minute estimate, exported so the public blog page can show a
 *  real "X min read" badge using the exact same math as the UX score check. */
export function estimateReadingTime(words: number): number {
  return Math.max(1, Math.round(words / 200));
}

export function estimateReadingTimeFromHtml(html: string): number {
  return estimateReadingTime(countWords(stripHtml(html || "")));
}

/** Plain-text word count of a content HTML string — exported so the editor
 *  can gate the score breakdown on "is there actually anything to score
 *  yet" without duplicating the stripHtml/countWords logic. */
export function plainTextWordCount(html: string): number {
  return countWords(stripHtml(html || ""));
}

// ─────────────────────────── Shared context ─────────────────────────────────

interface Ctx {
  plainText: string;
  words: string[];
  wordCount: number;
  sentences: string[];
  paragraphs: string[];
  headings: { level: number; text: string }[];
  links: { href: string; text: string; rel: string; internal: boolean }[];
  images: { src: string; alt: string; hasWidth: boolean; hasHeight: boolean; lazy: boolean }[];
  focusKeywordLower: string;
}

function buildContext(input: SeoAnalysisInput): Ctx {
  const html = input.contentHtml || "";
  const plainText = stripHtml(html);
  const words = plainText.split(/\s+/).filter(Boolean);
  const sentences = splitSentences(plainText);
  const paragraphs = extractTag(html, "p").filter(Boolean);
  const headings = extractHeadings(html);
  const siteHost = safeHost(input.siteUrl);
  const links = extractLinks(html).map((l) => ({ ...l, internal: isInternalHref(l.href, siteHost) }));
  const images = extractImages(html);
  return {
    plainText, words, wordCount: words.length, sentences, paragraphs,
    headings, links, images,
    focusKeywordLower: (input.focusKeyword || "").trim().toLowerCase(),
  };
}

// ─────────────────────────── Category scorers ──────────────────────────────

function scoreMetadata(input: SeoAnalysisInput, ctx: Ctx): SeoCategoryResult {
  const checks: SeoCheck[] = [];
  const kw = ctx.focusKeywordLower;
  const title = (input.seo.metaTitle || input.title).trim();
  const desc = (input.seo.metaDescription || input.excerpt).trim();

  checks.push(boolCheck("title-exists", "Title tag exists", !!title, "Title tag is set.", "Set a title or meta title."));
  checks.push(makeCheck("title-length", "Title length (30–60 characters)", title ? bandScore(title.length, 30, 60, 20) : 0, `${title.length} characters.`));

  if (kw) {
    checks.push(boolCheck("title-kw", "Focus keyword in title", title.toLowerCase().includes(kw),
      "Focus keyword appears in the title.", "Add the focus keyword to the title."));
    const idx = title.toLowerCase().indexOf(kw);
    checks.push(boolCheck("title-kw-early", "Focus keyword appears early in the title",
      idx >= 0 && idx <= Math.max(10, title.length * 0.5),
      "Keyword appears in the first half of the title.", "Move the focus keyword closer to the start of the title."));
  }

  if (input.otherPosts?.length && title) {
    const dupTitle = input.otherPosts.some((p) => p.metaTitle?.trim().toLowerCase() === title.toLowerCase());
    checks.push(boolCheck("title-unique", "Title is unique sitewide", !dupTitle, "No other post shares this title.", "Another post uses the exact same title — make it unique."));
  }

  checks.push(boolCheck("desc-exists", "Meta description exists", !!desc, "Meta description is set.", "Set a meta description or excerpt."));
  checks.push(makeCheck("desc-length", "Meta description length (120–160 characters)", desc ? bandScore(desc.length, 120, 160, 40) : 0, `${desc.length} characters.`));

  if (kw) {
    checks.push(boolCheck("desc-kw", "Focus keyword in meta description", desc.toLowerCase().includes(kw),
      "Focus keyword appears in the meta description.", "Add the focus keyword to the meta description."));
  }

  const actionWord = ACTION_PHRASES.some((a) => desc.toLowerCase().includes(a));
  checks.push(boolCheck("desc-action", "Meta description is action-oriented", !desc || actionWord,
    desc ? "Uses an action phrase (e.g. \"learn\", \"get\", \"discover\")." : "Add a call to action once a description is set.",
    "Add an action phrase like \"Learn\", \"Discover\", or \"Get\" to encourage clicks."));

  if (input.otherPosts?.length && desc) {
    const dupDesc = input.otherPosts.some((p) => p.metaDescription?.trim().toLowerCase() === desc.toLowerCase());
    checks.push(boolCheck("desc-unique", "Meta description unique sitewide", !dupDesc, "No other post shares this meta description.", "Another post uses the exact same meta description — make it unique."));
  }

  checks.push(makeCheck("url-short", "URL is short", bandScore(input.slug.length, 1, 60, 20), `Slug is ${input.slug.length} characters.`));

  if (kw) {
    const kwSlug = slugifyLocal(input.focusKeyword);
    checks.push(boolCheck("url-kw", "Focus keyword in URL", !!kwSlug && input.slug.includes(kwSlug),
      "URL includes the focus keyword.", "Include the focus keyword in the URL slug."));
  }

  const slugParts = input.slug.split("-").filter(Boolean);
  const stopCount = slugParts.filter((p) => STOP_WORDS.has(p)).length;
  checks.push(makeCheck("url-stopwords", "URL avoids unnecessary stop words",
    slugParts.length ? Math.max(0, 100 - stopCount * 35) : 100,
    stopCount ? `URL contains ${stopCount} stop word(s) (e.g. "and", "the", "of").` : "No unnecessary stop words in the URL."));

  const canonical = input.seo.canonicalUrl.trim();
  checks.push(boolCheck("canonical-exists", "Canonical URL is set", !!canonical, "Canonical URL is set.", "Set a canonical URL (auto-fills from the slug)."));
  const expectedCanonical = `${input.siteUrl}/blog/${input.slug}`;
  checks.push(boolCheck("canonical-self", "Canonical is self-referencing",
    !canonical || canonical.replace(/\/$/, "") === expectedCanonical.replace(/\/$/, ""),
    "Canonical URL correctly points to this post.", "Canonical URL doesn't match this post's own URL."));

  const noindexPublished = input.status === "published" && input.seo.noindex;
  checks.push(makeCheck("robots", "Robots directive is coherent", noindexPublished ? 40 : 100,
    noindexPublished
      ? "Published but marked noindex — confirm that's intentional."
      : input.seo.noindex
        ? "Marked noindex while unpublished — fine."
        : "Indexable, no conflicting robots directives."));

  return buildCategory("metadata", "Metadata", 15, checks);
}

function scoreHeadings(_input: SeoAnalysisInput, ctx: Ctx): SeoCategoryResult {
  const checks: SeoCheck[] = [];

  // The page's H1 is the post title, rendered by the template — content
  // itself should contain zero <h1> tags (a duplicate H1 is an SEO bug).
  const h1sInContent = ctx.headings.filter((h) => h.level === 1).length;
  checks.push(boolCheck("single-h1", "Exactly one H1 on the page", h1sInContent === 0,
    "The page title serves as the H1; body content has no duplicate H1.",
    `Body content contains ${h1sInContent} H1 tag(s) in addition to the page title — change them to H2.`));

  const h2Count = ctx.headings.filter((h) => h.level === 2).length;
  checks.push(boolCheck("has-h2", "At least one H2 subheading", h2Count > 0,
    `Content has ${h2Count} H2 subheading(s).`, "No H2 subheadings found — break up the content with subheadings."));

  // These two only mean something once there's at least one heading to
  // judge the order of. With zero headings there's no sequence to have
  // gotten right or wrong, so they're left out rather than counted as a
  // free pass — that would inflate the score for a post that simply
  // hasn't been outlined yet (has-h2 above already flags that gap).
  if (ctx.headings.length > 0) {
    let skipped = false;
    let beforeFirstH2 = false;
    let seenH2 = false;
    let lastLevel = 1; // baseline: the page-level H1
    for (const h of ctx.headings) {
      if (h.level > 2 && !seenH2) beforeFirstH2 = true;
      if (h.level === 2) seenH2 = true;
      if (h.level - lastLevel > 1) skipped = true;
      lastLevel = h.level;
    }
    checks.push(boolCheck("no-skipped-levels", "No skipped heading levels", !skipped,
      "Heading levels progress logically.", "A heading level is skipped (e.g. H2 straight to H4) — keep the order sequential."));
    checks.push(boolCheck("h2-before-h3", "H2 used before deeper subheadings", !beforeFirstH2,
      "Subheading order starts at H2 as expected.", "An H3+ heading appears before any H2 — restructure so H2 comes first."));
  }

  return buildCategory("headings", "Headings", 10, checks);
}

function scoreKeywordOptimization(input: SeoAnalysisInput, ctx: Ctx): SeoCategoryResult {
  const checks: SeoCheck[] = [];
  const kw = ctx.focusKeywordLower;

  if (!kw) {
    checks.push(makeCheck("no-focus-kw", "Focus keyword set", 0, "No focus keyword set — add one (Search Appearance) to unlock these checks."));
    return buildCategory("keyword", "Keyword Optimization", 15, checks);
  }

  const titleL = (input.seo.metaTitle || input.title).toLowerCase();
  checks.push(boolCheck("kw-title", "In the title", titleL.includes(kw), "Focus keyword appears in the title.", "Add the focus keyword to the title."));
  checks.push(boolCheck("kw-h1", "In the H1 (page title)", input.title.toLowerCase().includes(kw), "Focus keyword appears in the post title (rendered as the page H1).", "Add the focus keyword to the post title."));

  const firstPara = (ctx.paragraphs[0] || "").toLowerCase();
  const lastPara = (ctx.paragraphs[ctx.paragraphs.length - 1] || "").toLowerCase();
  checks.push(boolCheck("kw-first-para", "In the first paragraph", firstPara.includes(kw), "Focus keyword appears early in the content.", "Mention the focus keyword in the opening paragraph."));
  checks.push(boolCheck("kw-last-para", "In the closing paragraph", ctx.paragraphs.length > 0 && lastPara.includes(kw), "Focus keyword appears in the closing paragraph.", "Mention the focus keyword again near the end/CTA."));

  const h2s = ctx.headings.filter((h) => h.level === 2);
  checks.push(boolCheck("kw-h2", "In at least one H2", h2s.some((h) => h.text.toLowerCase().includes(kw)), "Focus keyword appears in a subheading.", "Work the focus keyword into at least one H2."));

  const descL = (input.seo.metaDescription || input.excerpt).toLowerCase();
  checks.push(boolCheck("kw-meta", "In the meta description", descL.includes(kw), "Focus keyword appears in the meta description.", "Add the focus keyword to the meta description."));

  const kwSlug = slugifyLocal(input.focusKeyword);
  checks.push(boolCheck("kw-url", "In the URL", !!kwSlug && input.slug.includes(kwSlug), "Focus keyword appears in the URL.", "Include the focus keyword in the URL slug."));

  const density = ctx.wordCount ? occurrences(ctx.plainText, input.focusKeyword) / ctx.wordCount : 0;
  checks.push(makeCheck("kw-density", "Keyword isn't overused",
    density <= 0.025 ? 100 : density <= 0.04 ? 60 : 20,
    `Focus keyword density is ${(density * 100).toFixed(1)}% of the content.` + (density > 0.04 ? " That's likely keyword stuffing — vary your phrasing." : "")));

  const sk = input.secondaryKeywords.map((s) => s.trim()).filter(Boolean);
  if (sk.length) {
    const present = sk.filter((k) => ctx.plainText.toLowerCase().includes(k.toLowerCase()));
    checks.push(makeCheck("kw-secondary", "Secondary keywords used", Math.round((present.length / sk.length) * 100),
      `${present.length}/${sk.length} secondary keyword(s) found in the content.`));
  }

  return buildCategory("keyword", "Keyword Optimization", 15, checks);
}

function scoreContentQuality(input: SeoAnalysisInput, ctx: Ctx): SeoCategoryResult {
  const checks: SeoCheck[] = [];
  const html = input.contentHtml || "";

  checks.push(makeCheck("word-count", "Word count", wordCountScore(ctx.wordCount),
    `${ctx.wordCount} words.` + (ctx.wordCount < 300 ? " Aim for at least 600 words on topics that need real depth." : "")));

  // Paragraph/sentence length and active-voice only mean something once
  // there's actual prose to measure — with none, they're left out rather
  // than defaulting to a neutral-or-better score (word-count above already
  // reflects "nothing written yet").
  if (ctx.paragraphs.length > 0) {
    const avgPara = ctx.paragraphs.reduce((s, p) => s + countWords(p), 0) / ctx.paragraphs.length;
    checks.push(makeCheck("para-length", "Paragraph length", bandScore(avgPara, 20, 120, 80), `Average paragraph is ${Math.round(avgPara)} words.`));
  }

  if (ctx.sentences.length > 0) {
    const avgSent = ctx.words.length / ctx.sentences.length;
    checks.push(makeCheck("sentence-length", "Sentence length", bandScore(avgSent, 8, 20, 15), `Average sentence is ${avgSent.toFixed(1)} words.`));

    const passive = passiveVoiceRatio(ctx.sentences);
    checks.push(makeCheck("passive-voice", "Active voice", 100 - Math.min(100, passive * 400), `${Math.round(passive * 100)}% of sentences look passive.`));
  }

  const transitions = countTransitionWords(ctx.plainText);
  const transitionRatio = ctx.paragraphs.length ? transitions / ctx.paragraphs.length : 0;
  checks.push(makeCheck("transitions", "Transition words", Math.min(100, transitionRatio * 140), `${transitions} transition word(s) across ${ctx.paragraphs.length} paragraph(s).`));

  checks.push(boolCheck("lists", "Bullet or numbered lists", /<(ul|ol)[\s>]/i.test(html), "Content includes a list.", "Consider adding a bullet or numbered list to break up the text."));
  checks.push(boolCheck("images-present", "Images", ctx.images.length > 0 || !!input.featuredImage, "At least one image is present.", "Add an image to make the post more engaging."));
  checks.push(boolCheck("faq", "FAQ section", ctx.headings.some((h) => /faq|frequently asked/i.test(h.text)), "Includes an FAQ section.", "Consider adding an FAQ section — good for featured snippets."));
  checks.push(boolCheck("examples", "Examples", /\bfor example\b|\bfor instance\b|\bsuch as\b|\be\.g\.\b/i.test(ctx.plainText), "Includes examples.", "Consider adding a concrete example."));
  checks.push(boolCheck("statistics", "Data or statistics", /\d+(\.\d+)?\s?%|\b\d{2,}\s?(million|billion|thousand)\b/i.test(ctx.plainText), "References data or statistics.", "Consider backing claims with a stat or data point."));
  checks.push(boolCheck("quotes", "Quotes or citations", /<blockquote[\s>]/i.test(html), "Includes a quote or citation.", "Optional — a quote or expert citation can add credibility."));

  return buildCategory("content", "Content Quality", 15, checks);
}

function scoreReadability(_input: SeoAnalysisInput, ctx: Ctx): SeoCategoryResult {
  const checks: SeoCheck[] = [];

  // Every check below needs real sentences/paragraphs/words to measure —
  // with none, they're left out entirely rather than defaulting to a
  // neutral-or-better score, which would make an unwritten post look
  // like it's already reasonably readable.
  if (ctx.sentences.length > 0) {
    const avgSent = ctx.words.length / ctx.sentences.length;
    checks.push(makeCheck("sentence-length-r", "Sentence length", bandScore(avgSent, 8, 20, 15), `Average sentence is ${avgSent.toFixed(1)} words.`));

    const passive = passiveVoiceRatio(ctx.sentences);
    checks.push(makeCheck("passive-r", "Active voice", 100 - Math.min(100, passive * 400), `${Math.round(passive * 100)}% of sentences look passive.`));

    const longRun = maxConsecutiveLongSentences(ctx.sentences, 25);
    checks.push(makeCheck("consecutive-long", "No runs of long sentences", longRun <= 1 ? 100 : longRun === 2 ? 60 : 20,
      longRun <= 1 ? "No problematic runs of long sentences." : `${longRun} long sentences appear in a row — break them up.`));
  }

  if (ctx.paragraphs.length > 0) {
    const avgPara = ctx.paragraphs.reduce((s, p) => s + countWords(p), 0) / ctx.paragraphs.length;
    checks.push(makeCheck("para-length-r", "Paragraph length", bandScore(avgPara, 20, 120, 80), `Average paragraph is ${Math.round(avgPara)} words.`));
  }

  const transitions = countTransitionWords(ctx.plainText);
  const transitionRatio = ctx.paragraphs.length ? transitions / ctx.paragraphs.length : 0;
  checks.push(makeCheck("transitions-r", "Transition words", Math.min(100, transitionRatio * 140), `${transitions} transition word(s) used.`));

  if (ctx.wordCount > 0) {
    const wordsPerHeading = ctx.headings.length ? ctx.wordCount / ctx.headings.length : ctx.wordCount;
    checks.push(makeCheck("subheading-freq", "Subheading frequency", ctx.wordCount < 150 ? 100 : bandScore(wordsPerHeading, 80, 350, 250), `About ${Math.round(wordsPerHeading)} words per heading.`));

    const flesch = fleschReadingEase(ctx.plainText);
    checks.push(makeCheck("flesch", "Reading ease (Flesch score)", bandScore(flesch, 50, 80, 25), `Flesch reading ease score: ${flesch}/100.`));
  }

  return buildCategory("readability", "Readability", 10, checks);
}

function scoreInternalLinking(input: SeoAnalysisInput, ctx: Ctx): SeoCategoryResult {
  const checks: SeoCheck[] = [];
  const internalLinks = ctx.links.filter((l) => l.internal);

  checks.push(makeCheck("internal-count", "Internal links",
    internalLinks.length === 0 ? 20 : internalLinks.length === 1 ? 55 : internalLinks.length <= 8 ? 100 : 85,
    `${internalLinks.length} internal link(s) found.` + (internalLinks.length === 0 ? " Link to at least one other relevant page." : "")));

  const distinctAnchors = new Set(internalLinks.map((l) => l.text.trim().toLowerCase())).size;
  checks.push(makeCheck("anchor-diversity", "Anchor text diversity",
    internalLinks.length <= 1 ? 100 : Math.round((distinctAnchors / internalLinks.length) * 100),
    internalLinks.length <= 1 ? "Not enough links yet to assess." : `${distinctAnchors}/${internalLinks.length} internal links use distinct anchor text.`));

  if (input.otherPosts?.length) {
    const linkPattern = new RegExp(`href=["'][^"']*/blog/${escapeRegExp(input.slug)}/?["']`, "i");
    const isLinkedFromElsewhere = input.otherPosts.some((p) => linkPattern.test(p.contentHtml));
    checks.push(makeCheck("orphan", "Linked from other content",
      input.status !== "published" ? 60 : isLinkedFromElsewhere ? 100 : 40,
      input.status !== "published"
        ? "Not published yet — the orphan-page check runs once it's live."
        : isLinkedFromElsewhere
          ? "At least one other post links here."
          : "No other post currently links to this one — add a link from a related article."));
  }

  return buildCategory("internal", "Internal Linking", 10, checks);
}

function scoreExternalLinking(_input: SeoAnalysisInput, ctx: Ctx): SeoCategoryResult {
  const checks: SeoCheck[] = [];
  const external = ctx.links.filter((l) => !l.internal);
  const insecure = external.filter((l) => l.href.startsWith("http://"));

  checks.push(boolCheck("https", "External links use HTTPS", insecure.length === 0,
    external.length === 0 ? "No external links." : "All external links use HTTPS.",
    `${insecure.length} external link(s) use insecure http://.`));

  const perWords = ctx.wordCount ? external.length / (ctx.wordCount / 150) : 0;
  checks.push(makeCheck("ext-density", "External link count is reasonable", external.length === 0 ? 70 : bandScore(perWords, 0, 1, 1.5),
    `${external.length} external link(s).`));

  const withRel = external.filter((l) => l.rel && l.rel.trim());
  checks.push(makeCheck("ext-rel", "rel attributes on external links",
    external.length === 0 ? 100 : Math.round((withRel.length / external.length) * 100),
    external.length === 0 ? "No external links to review." : `${withRel.length}/${external.length} external links have a rel attribute set.`));

  return buildCategory("external", "External Linking", 5, checks);
}

const GENERIC_IMAGE_NAME_RE = /(^|\/)(img|image|photo|dsc|screenshot|untitled)[-_]?\d*\.[a-z0-9]+(\?.*)?$/i;
const NUMERIC_IMAGE_NAME_RE = /(^|\/)\d{4,}\.[a-z0-9]+(\?.*)?$/i;

function scoreImageSeo(input: SeoAnalysisInput, ctx: Ctx): SeoCategoryResult {
  const checks: SeoCheck[] = [];

  checks.push(boolCheck("featured-exists", "Featured image set", !!input.featuredImage, "Featured image is set.", "Set a featured image — used for social previews and blog cards."));
  checks.push(boolCheck("featured-alt", "Featured image has descriptive alt text",
    !!input.featuredImage && input.featuredImageAlt.trim().split(/\s+/).filter(Boolean).length >= 3,
    "Featured image alt text is descriptive.",
    input.featuredImage ? "Add descriptive alt text (3+ words) to the featured image." : "Set a featured image first."));

  const allImgs = [...ctx.images];
  if (input.featuredImage) allImgs.push({ src: input.featuredImage, alt: input.featuredImageAlt, hasWidth: true, hasHeight: true, lazy: true });
  const withoutAlt = allImgs.filter((i) => !i.alt || !i.alt.trim());
  checks.push(makeCheck("alt-coverage", "Images have alt text",
    allImgs.length === 0 ? 100 : Math.round(((allImgs.length - withoutAlt.length) / allImgs.length) * 100),
    allImgs.length === 0 ? "No images to check yet." : `${allImgs.length - withoutAlt.length}/${allImgs.length} image(s) have alt text.`));

  const modernFmt = /\.(webp|avif)(\?|$)/i.test(input.featuredImage || "");
  checks.push(makeCheck("modern-format", "Modern image format (WebP/AVIF)", !input.featuredImage ? 60 : modernFmt ? 100 : 55,
    !input.featuredImage ? "No featured image yet." : modernFmt ? "Featured image uses a modern format." : "Consider converting the featured image to WebP/AVIF for faster loading."));

  const genericName = GENERIC_IMAGE_NAME_RE.test(input.featuredImage || "") || NUMERIC_IMAGE_NAME_RE.test(input.featuredImage || "");
  checks.push(makeCheck("filename", "Descriptive image filename", !input.featuredImage ? 60 : genericName ? 30 : 100,
    !input.featuredImage ? "No featured image yet." : genericName
      ? "Featured image filename looks generic (e.g. IMG_1234.jpg) — a descriptive, hyphenated filename helps image search."
      : "Featured image filename looks descriptive."));

  if (ctx.images.length) {
    const noDims = ctx.images.filter((i) => !i.hasWidth || !i.hasHeight);
    checks.push(makeCheck("dims", "Images specify width/height", Math.round(((ctx.images.length - noDims.length) / ctx.images.length) * 100),
      `${ctx.images.length - noDims.length}/${ctx.images.length} in-content image(s) specify width/height (prevents layout shift).`));
    const noLazy = ctx.images.filter((i) => !i.lazy);
    checks.push(makeCheck("lazy", "Images use lazy loading", Math.round(((ctx.images.length - noLazy.length) / ctx.images.length) * 100),
      `${ctx.images.length - noLazy.length}/${ctx.images.length} in-content image(s) use loading="lazy".`));
  }

  return buildCategory("images", "Image SEO", 10, checks);
}

function scoreSchema(input: SeoAnalysisInput, ctx: Ctx): SeoCategoryResult {
  const checks: SeoCheck[] = [];

  checks.push(boolCheck("article-ready", "Article schema data complete", !!(input.title && input.author && input.category),
    "Title, author, and category are all set — enough for a complete Article schema.", "Fill in title, author, and category so Article schema can be generated."));
  checks.push(boolCheck("image-ready", "ImageObject schema data ready", !!input.featuredImage,
    "Featured image will populate the schema's image field.", "Add a featured image to complete the ImageObject schema."));
  checks.push(boolCheck("author-ready", "Author schema data ready", !!input.author.trim(), "Author name is set.", "Add an author name."));
  checks.push(makeCheck("breadcrumb", "BreadcrumbList schema", 100, "Rendered automatically by the blog template (Home › Blog › Post)."));

  const hasFaqContent = ctx.headings.some((h) => /faq|frequently asked/i.test(h.text));
  checks.push(makeCheck("faq-schema", "FAQPage schema", hasFaqContent ? 100 : 70,
    hasFaqContent ? "FAQ content detected — eligible for FAQPage schema." : "No FAQ section detected — FAQPage schema isn't applicable to this post."));

  return buildCategory("schema", "Schema", 5, checks);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- ctx kept for signature parity with the other category scorers below
function scoreTechnicalSeo(input: SeoAnalysisInput, _ctx: Ctx): SeoCategoryResult {
  const checks: SeoCheck[] = [];

  const indexable = input.status === "published" && !input.seo.noindex;
  checks.push(makeCheck("indexable", "Indexable & in sitemap", indexable ? 100 : input.status === "published" ? 40 : 70,
    input.status !== "published"
      ? "Not published yet — will be indexable once published."
      : indexable
        ? "Published, indexable, and included in the sitemap."
        : "Published but marked noindex — excluded from search and the sitemap."));

  const canonicalOk = !!input.seo.canonicalUrl && input.seo.canonicalUrl.startsWith("https://");
  checks.push(boolCheck("canonical-https", "Canonical URL set over HTTPS", canonicalOk, "Canonical URL is set and uses HTTPS.", "Set a canonical URL using https://."));

  const ogComplete = !!(input.seo.ogTitle && input.seo.ogDescription && input.seo.ogImage);
  const ogAny = !!(input.seo.ogTitle || input.seo.ogDescription || input.seo.ogImage);
  checks.push(makeCheck("og-complete", "Open Graph & Twitter Card complete", ogComplete ? 100 : ogAny ? 55 : 20,
    ogComplete ? "OG title, description, and image are all set (also powers the Twitter card)." : "Fill in OG title, description, and image in Social Sharing."));

  checks.push(makeCheck("dup-url", "No duplicate URL", 100, "Slugs are enforced unique at save time."));

  // Core Web Vitals — real lab data via Google PageSpeed Insights, fetched
  // on demand (POST /api/blog/[id]/pagespeed) since it needs a live URL and
  // takes several seconds — not something to run on every keystroke.
  const cwv = input.coreWebVitals;
  if (input.status !== "published") {
    checks.push(makeCheck("cwv", "Core Web Vitals", 60, "Available once this post is published — run the check from the Performance box."));
  } else if (!cwv || !cwv.checkedAt) {
    checks.push(makeCheck("cwv", "Core Web Vitals", 50, "Not checked yet — click \"Run Core Web Vitals check\" in the Performance box."));
  } else {
    const lcpOk = cwv.lcp !== null && cwv.lcp <= 2.5;
    const clsOk = cwv.cls !== null && cwv.cls <= 0.1;
    const inpOk = cwv.inp !== null && cwv.inp <= 200;
    const passCount = [lcpOk, clsOk, inpOk].filter(Boolean).length;
    checks.push(makeCheck("cwv", "Core Web Vitals", Math.round((passCount / 3) * 100),
      `LCP ${cwv.lcp ?? "—"}s · CLS ${cwv.cls ?? "—"} · INP ${cwv.inp ?? "—"}ms (checked ${new Date(cwv.checkedAt).toLocaleDateString()}).`));
  }

  return buildCategory("technical", "Technical SEO", 5, checks);
}

function scoreUserExperience(input: SeoAnalysisInput, ctx: Ctx): SeoCategoryResult {
  const checks: SeoCheck[] = [];

  const hasFaqContent = ctx.headings.some((h) => /faq|frequently asked/i.test(h.text));
  checks.push(makeCheck("faq-ux", "FAQ section", hasFaqContent ? 100 : 70,
    hasFaqContent ? "FAQ section improves scannability and snippet eligibility." : "Optional — an FAQ section can improve UX and snippet eligibility."));
  checks.push(makeCheck("related", "Related/recent posts shown", 100, "The template always shows a Recent Posts sidebar."));
  checks.push(makeCheck("reading-time", "Estimated reading time shown", 100, `~${estimateReadingTime(ctx.wordCount)} min read — shown on the article.`));
  checks.push(boolCheck("author-shown", "Author attribution shown", !!input.author?.trim() || false, "Author is shown on the article.", "Add an author name."));
  checks.push(makeCheck("breadcrumb-ux", "Breadcrumb navigation", 100, "Home › Blog breadcrumb is shown on every article."));
  checks.push(makeCheck("share", "Social share buttons", 30, "Not currently built on the blog template — an opportunity to add, not a hard requirement."));

  return buildCategory("ux", "User Experience", 5, checks);
}

// ─────────────────────────── Entry point ────────────────────────────────────

export function scoreBlogPost(input: SeoAnalysisInput): SeoScoreResult {
  const ctx = buildContext(input);

  const categories: SeoCategoryResult[] = [
    scoreMetadata(input, ctx),
    scoreHeadings(input, ctx),
    scoreKeywordOptimization(input, ctx),
    scoreContentQuality(input, ctx),
    scoreReadability(input, ctx),
    scoreInternalLinking(input, ctx),
    scoreExternalLinking(input, ctx),
    scoreImageSeo(input, ctx),
    scoreSchema(input, ctx),
    scoreTechnicalSeo(input, ctx),
    scoreUserExperience(input, ctx),
  ];

  const totalWeight = categories.reduce((s, c) => s + c.weight, 0) || 1;
  const overall = Math.round(categories.reduce((s, c) => s + c.score * c.weight, 0) / totalWeight);

  return {
    overall: clamp(overall, 0, 100),
    categories,
    notScored: [
      {
        key: "ai-content",
        label: "AI Content Quality",
        reason: "Requires an LLM API call to assess semantic depth and E-E-A-T signals — not wired up. This category's weight is redistributed across the 11 measurable categories above rather than estimated.",
      },
    ],
  };
}

/** Small helper used by both blog-store.ts and blog-editor.tsx to turn a
 *  Meta-keywords comma list into the "secondary keywords" the engine wants. */
export function splitKeywords(csv: string | string[]): string[] {
  const arr = Array.isArray(csv) ? csv : csv.split(",");
  return arr.map((k) => k.trim()).filter(Boolean);
}
