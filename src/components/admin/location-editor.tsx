"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Location, LocationStatus } from "@/types/admin";
import { ImageUpload } from "@/components/admin/image-upload";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import LocationMap from "@/components/common/LocationMap";
import { useToast } from "@/components/admin/toast";
import { siteConfig } from "@/config/site";

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab = "content" | "map-faq" | "seo" | "settings";

type FaqRow = { question: string; answer: string };

type FormData = {
  city:                string;
  regionLabel:         string;
  heroHeading:         string;
  introBody:           string;
  mapQuery:            string;
  faqHeading:          string;
  faqs:                FaqRow[];
  relatedServiceSlugs: string[];
  status:              LocationStatus;
  seo: {
    metaTitle:       string;
    metaDescription: string;
    canonicalUrl:    string;
    keywords:        string;
    ogTitle:         string;
    ogDescription:   string;
    ogImage:         string;
    noindex:         boolean;
    nofollow:        boolean;
  };
};

type SaveStatus = "idle" | "saving" | "saved" | "error";

const SERVICE_OPTIONS: { slug: string; label: string }[] = [
  { slug: "permanent-residency",        label: "Permanent Residency"          },
  { slug: "sponsorship",                label: "Sponsorship"                  },
  { slug: "temporary-residence",        label: "Temporary Residence"          },
  { slug: "refugee-claim",              label: "Refugee Claim"                },
  { slug: "irb-hearings",               label: "IRB Hearings & Appeals"       },
  { slug: "refused-applications",       label: "Refused Applications"         },
  { slug: "humanitarian-compassionate", label: "Humanitarian & Compassionate" },
  { slug: "inadmissibility",            label: "Inadmissibility"              },
  { slug: "misrepresentation",          label: "Misrepresentation"            },
  { slug: "pr-card-citizenship",        label: "PR Card / Citizenship"        },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function buildPayload(form: FormData) {
  return {
    city:                 form.city.trim(),
    regionLabel:          form.regionLabel.trim(),
    heroHeading:          form.heroHeading.trim(),
    introBody:            form.introBody,
    mapQuery:             form.mapQuery.trim(),
    faqHeading:           form.faqHeading.trim() || "Frequently Asked Questions",
    faqs:                 form.faqs.filter((f) => f.question.trim() && f.answer.trim()),
    relatedServiceSlugs:  form.relatedServiceSlugs,
    status:               form.status,
    seo: {
      metaTitle:       form.seo.metaTitle.trim(),
      metaDescription: form.seo.metaDescription.trim(),
      canonicalUrl:    form.seo.canonicalUrl.trim(),
      keywords:        form.seo.keywords.split(",").map((k) => k.trim()).filter(Boolean),
      ogTitle:         form.seo.ogTitle.trim(),
      ogDescription:   form.seo.ogDescription.trim(),
      ogImage:         form.seo.ogImage.trim() || null,
      noindex:         form.seo.noindex,
      nofollow:        form.seo.nofollow,
    },
  };
}

const EMPTY_FORM: FormData = {
  city:                "",
  regionLabel:         "",
  heroHeading:         "",
  introBody:           "",
  mapQuery:            "",
  faqHeading:          "Frequently Asked Questions",
  faqs:                [],
  relatedServiceSlugs: [],
  status:              "draft",
  seo: {
    metaTitle:       "",
    metaDescription: "",
    canonicalUrl:    "",
    keywords:        "",
    ogTitle:         "",
    ogDescription:   "",
    ogImage:         "",
    noindex:         false,
    nofollow:        false,
  },
};

function locationToForm(loc: Location): FormData {
  return {
    city:                loc.city,
    regionLabel:         loc.regionLabel,
    heroHeading:         loc.heroHeading,
    introBody:           loc.introBody,
    mapQuery:            loc.mapQuery,
    faqHeading:          loc.faqHeading,
    faqs:                loc.faqs.length ? loc.faqs : [],
    relatedServiceSlugs: loc.relatedServiceSlugs,
    status:              loc.status,
    seo: {
      metaTitle:       loc.seo.metaTitle,
      metaDescription: loc.seo.metaDescription,
      canonicalUrl:    loc.seo.canonicalUrl,
      keywords:        loc.seo.keywords.join(", "),
      ogTitle:         loc.seo.ogTitle,
      ogDescription:   loc.seo.ogDescription,
      ogImage:         loc.seo.ogImage ?? "",
      noindex:         loc.seo.noindex,
      nofollow:        loc.seo.nofollow,
    },
  };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const tabs: { id: Tab; label: string }[] = [
    { id: "content",  label: "Content"    },
    { id: "map-faq",  label: "Map & FAQ"  },
    { id: "seo",      label: "SEO"        },
    { id: "settings", label: "Settings"   },
  ];
  return (
    <div className="flex border-b border-zinc-200">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={`px-5 py-3 text-sm font-medium transition border-b-2 -mb-px ${
            tab === t.id
              ? "border-red-600 text-red-600"
              : "border-transparent text-zinc-500 hover:text-zinc-800"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-zinc-700">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-zinc-400">{hint}</p>}
    </div>
  );
}

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-400/20";

function charColor(len: number, warn: number, max: number) {
  if (len > max)  return "text-red-600 font-semibold";
  if (len > warn) return "text-yellow-600";
  return "text-zinc-400";
}

function GooglePreview({ title, description, url }: { title: string; description: string; url: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4">
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-zinc-500">Google preview</p>
      <p className="truncate text-xs text-zinc-500">{url || `${siteConfig.siteUrl}/your-city-slug`}</p>
      <p className="mt-0.5 truncate text-[17px] leading-snug text-blue-700">
        {title || "Location page title"}
      </p>
      <p className="mt-0.5 line-clamp-2 text-sm text-zinc-600">
        {description || "Meta description will appear here…"}
      </p>
    </div>
  );
}

function SEOWarnings({ form }: { form: FormData }) {
  const warnings: string[] = [];
  if (!form.seo.metaTitle)       warnings.push("Missing meta title");
  if (!form.seo.metaDescription) warnings.push("Missing meta description");
  if (!form.seo.canonicalUrl)    warnings.push("Missing canonical URL");
  if (!form.seo.ogImage)         warnings.push("Missing Open Graph image");
  if (stripHtml(form.introBody).length < 200) warnings.push("Intro content is thin (under 200 characters) — pages that only swap the city name risk being flagged as duplicate content");
  if (form.seo.metaTitle.length > 60)  warnings.push("Meta title is over 60 characters");
  if (form.seo.metaDescription.length > 160) warnings.push("Meta description is over 160 characters");
  if (warnings.length === 0) return null;
  return (
    <div className="rounded-md border border-yellow-200 bg-yellow-50 p-3">
      <p className="mb-1.5 text-xs font-semibold text-yellow-800">SEO warnings</p>
      <ul className="space-y-0.5">
        {warnings.map((w) => (
          <li key={w} className="flex items-center gap-1.5 text-xs text-yellow-700">
            <span>⚠</span> {w}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Main editor ──────────────────────────────────────────────────────────────

export function LocationEditor({ locationId }: { locationId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(locationId);

  const [tab, setTab]               = useState<Tab>("content");
  const [form, setForm]             = useState<FormData>(EMPTY_FORM);
  const [loading, setLoading]       = useState(isEdit);
  const [saving, setSaving]         = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [lastSaved, setLastSaved]   = useState<Date | null>(null);
  const [error, setError]           = useState("");
  const toast = useToast();

  const hasUnsaved  = useRef(false);
  const autoSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // While these are false, the field auto-fills from `city` / `introBody`.
  // They flip to true the moment the admin edits the field directly.
  const regionLocked      = useRef(false);
  const heroHeadingLocked = useRef(false);
  const mapQueryLocked    = useRef(false);
  const metaTitleLocked   = useRef(false);
  const metaDescLocked    = useRef(false);
  const canonicalLocked   = useRef(false);

  // ── Load existing location ──────────────────────────────────────────────────

  useEffect(() => {
    if (!locationId) return;
    fetch(`/api/locations/${locationId}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          setForm(locationToForm(j.data.location));
          // Lock auto-population — an existing location already has real values.
          regionLocked.current      = true;
          heroHeadingLocked.current = true;
          mapQueryLocked.current    = true;
          metaTitleLocked.current   = true;
          metaDescLocked.current    = true;
          canonicalLocked.current   = true;
        } else {
          setError("Location not found.");
        }
      })
      .catch(() => setError("Failed to load location."))
      .finally(() => setLoading(false));
  }, [locationId]);

  const slugPreview = slugify(form.city);

  // ── City → auto-mirror region / hero heading / map query / meta title (new only) ──

  function handleCityChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    hasUnsaved.current = true;
    setForm((f) => ({
      ...f,
      city: val,
      regionLabel: regionLocked.current ? f.regionLabel : (val ? `${val}, Ontario` : ""),
      heroHeading: heroHeadingLocked.current ? f.heroHeading : (val ? `Immigration Consultants Serving ${val}` : ""),
      mapQuery:    mapQueryLocked.current    ? f.mapQuery    : (val ? `${val}, Ontario, Canada` : ""),
      seo: {
        ...f.seo,
        metaTitle:    metaTitleLocked.current ? f.seo.metaTitle : (val ? `Immigration Consultants Serving ${val} - ZF Canada` : ""),
        canonicalUrl: canonicalLocked.current ? f.seo.canonicalUrl : (val ? `${siteConfig.siteUrl}/${slugify(val)}` : ""),
      },
    }));
  }

  function handleRegionChange(e: React.ChangeEvent<HTMLInputElement>) {
    regionLocked.current = true;
    const val = e.target.value;
    hasUnsaved.current = true;
    setForm((f) => ({
      ...f,
      regionLabel: val,
      mapQuery: mapQueryLocked.current ? f.mapQuery : (val ? `${val}, Canada` : f.mapQuery),
    }));
  }

  // Intro body → auto-mirrors to meta description (until user edits it directly).
  function handleIntroChange(html: string) {
    hasUnsaved.current = true;
    setForm((f) => ({
      ...f,
      introBody: html,
      seo: {
        ...f.seo,
        metaDescription: metaDescLocked.current ? f.seo.metaDescription : stripHtml(html).slice(0, 160),
      },
    }));
  }

  // ── Save ────────────────────────────────────────────────────────────────────

  const save = useCallback(async (notify = false, statusOverride?: LocationStatus) => {
    if (!form.city.trim())      { setError("City is required.");       return; }
    if (!stripHtml(form.introBody)) { setError("Intro content is required."); return; }
    setError("");
    setSaving(true);
    setSaveStatus("saving");

    try {
      const payload = buildPayload({
        ...form,
        status: statusOverride ?? form.status,
      });

      const res = isEdit
        ? await fetch(`/api/locations/${locationId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/locations", {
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
        if (statusOverride === "published") {
          toast.success("Location page published successfully!");
          setTimeout(() => router.push("/admin/locations"), 1500);
        } else if (notify && !isEdit) {
          router.push(`/admin/locations/${json.data.location.id}/edit`);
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
  }, [form, isEdit, locationId, router, toast]);

  // ── Auto-save in edit mode ──────────────────────────────────────────────────

  useEffect(() => {
    if (!isEdit || loading) return;
    if (!hasUnsaved.current) return;
    if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
    autoSaveRef.current = setTimeout(() => save(), 2000);
    return () => { if (autoSaveRef.current) clearTimeout(autoSaveRef.current); };
  }, [form, isEdit, loading, save]);

  // ── Field helpers ───────────────────────────────────────────────────────────

  function setField<K extends keyof FormData>(key: K, value: FormData[K]) {
    hasUnsaved.current = true;
    setForm((f) => ({ ...f, [key]: value }));
  }

  function setSeoField<K extends keyof FormData["seo"]>(key: K, value: FormData["seo"][K]) {
    hasUnsaved.current = true;
    setForm((f) => ({ ...f, seo: { ...f.seo, [key]: value } }));
  }

  function toggleService(slug: string) {
    hasUnsaved.current = true;
    setForm((f) => ({
      ...f,
      relatedServiceSlugs: f.relatedServiceSlugs.includes(slug)
        ? f.relatedServiceSlugs.filter((s) => s !== slug)
        : [...f.relatedServiceSlugs, slug],
    }));
  }

  function updateFaq(index: number, key: keyof FaqRow, value: string) {
    hasUnsaved.current = true;
    setForm((f) => ({
      ...f,
      faqs: f.faqs.map((faq, i) => (i === index ? { ...faq, [key]: value } : faq)),
    }));
  }

  function addFaq() {
    hasUnsaved.current = true;
    setForm((f) => ({ ...f, faqs: [...f.faqs, { question: "", answer: "" }] }));
  }

  function removeFaq(index: number) {
    hasUnsaved.current = true;
    setForm((f) => ({ ...f, faqs: f.faqs.filter((_, i) => i !== index) }));
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-zinc-400">
        Loading location…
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
            <Link href="/admin/locations" className="hover:text-zinc-800">Locations</Link>
            <span>/</span>
            <span>{isEdit ? "Edit location" : "New location"}</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-900">
            {isEdit ? (form.city || "Edit location") : "Add location page"}
          </h1>
          {slugPreview && (
            <p className="mt-0.5 text-xs text-zinc-400">{siteConfig.siteUrl}/{slugPreview}</p>
          )}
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
            href="/admin/locations"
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
            {saving ? "Saving…" : isEdit ? "Save" : "Create location"}
          </button>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Two-column layout */}
      <div className="flex gap-6">
        {/* Main panel */}
        <div className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white">
          <TabBar tab={tab} onChange={setTab} />

          <div className="p-6">

            {/* ── Content tab ── */}
            {tab === "content" && (
              <div className="space-y-5">
                <Field label="City *">
                  <input
                    type="text"
                    value={form.city}
                    onChange={handleCityChange}
                    placeholder="e.g. Toronto"
                    className={inputClass}
                    autoFocus
                  />
                </Field>

                <Field label="Region label" hint="Shown alongside the city name and used to build the default map query.">
                  <input
                    type="text"
                    value={form.regionLabel}
                    onChange={handleRegionChange}
                    placeholder="e.g. Toronto, Ontario"
                    className={inputClass}
                  />
                </Field>

                <Field label="Hero heading *">
                  <input
                    type="text"
                    value={form.heroHeading}
                    onChange={(e) => {
                      heroHeadingLocked.current = true;
                      setField("heroHeading", e.target.value);
                    }}
                    placeholder="Immigration Consultants Serving Toronto"
                    className={inputClass}
                  />
                </Field>

                <Field label="Intro content *" hint="This is the main body text visitors read. Keep it specific to this city — pages that just swap the name read as duplicate content to search engines.">
                  <RichTextEditor
                    value={form.introBody}
                    onChange={handleIntroChange}
                  />
                </Field>

                <Field label="Related services" hint="Cross-links this location to the service pages most relevant to it.">
                  <div className="grid grid-cols-2 gap-2 rounded-md border border-zinc-200 p-3">
                    {SERVICE_OPTIONS.map((svc) => (
                      <label key={svc.slug} className="flex items-center gap-2 text-sm text-zinc-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.relatedServiceSlugs.includes(svc.slug)}
                          onChange={() => toggleService(svc.slug)}
                          className="h-4 w-4 rounded border-zinc-300 text-red-600 focus:ring-red-500"
                        />
                        {svc.label}
                      </label>
                    ))}
                  </div>
                </Field>
              </div>
            )}

            {/* ── Map & FAQ tab ── */}
            {tab === "map-faq" && (
              <div className="space-y-6">
                <Field
                  label="Map search query"
                  hint='What the embedded map searches for. Defaults to the city + region so each page shows a map relevant to that city, not a fixed office pin.'
                >
                  <input
                    type="text"
                    value={form.mapQuery}
                    onChange={(e) => {
                      mapQueryLocked.current = true;
                      setField("mapQuery", e.target.value);
                    }}
                    placeholder="Toronto, Ontario, Canada"
                    className={inputClass}
                  />
                </Field>

                {form.mapQuery && (
                  <div className="overflow-hidden rounded-lg border border-zinc-200" style={{ aspectRatio: "16/6" }}>
                    <LocationMap query={form.mapQuery} title="Map preview" />
                  </div>
                )}

                <div className="border-t border-zinc-100 pt-5 space-y-4">
                  <Field label="FAQ section heading">
                    <input
                      type="text"
                      value={form.faqHeading}
                      onChange={(e) => setField("faqHeading", e.target.value)}
                      className={inputClass}
                    />
                  </Field>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="block text-sm font-medium text-zinc-700">
                        Location-specific FAQs
                      </label>
                      <button
                        type="button"
                        onClick={addFaq}
                        className="rounded-md border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50"
                      >
                        + Add question
                      </button>
                    </div>
                    <p className="mb-3 text-xs text-zinc-400">
                      Optional — leave empty to show the site&apos;s default FAQ list instead. Adding real answers here also powers this page&apos;s FAQ structured data for search engines.
                    </p>

                    {form.faqs.length === 0 ? (
                      <p className="rounded-md border border-dashed border-zinc-200 px-3 py-6 text-center text-xs text-zinc-400">
                        No location-specific FAQs yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {form.faqs.map((faq, i) => (
                          <div key={i} className="rounded-md border border-zinc-200 p-3">
                            <div className="mb-2 flex items-center justify-between">
                              <span className="text-xs font-medium text-zinc-500">Question {i + 1}</span>
                              <button
                                type="button"
                                onClick={() => removeFaq(i)}
                                className="text-xs text-red-600 hover:text-red-700"
                              >
                                Remove
                              </button>
                            </div>
                            <input
                              type="text"
                              value={faq.question}
                              onChange={(e) => updateFaq(i, "question", e.target.value)}
                              placeholder="Question"
                              className={`${inputClass} mb-2`}
                            />
                            <textarea
                              value={faq.answer}
                              onChange={(e) => updateFaq(i, "answer", e.target.value)}
                              placeholder="Answer"
                              rows={2}
                              className={inputClass}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ── SEO tab ── */}
            {tab === "seo" && (
              <div className="space-y-5">
                <SEOWarnings form={form} />

                <Field label="Meta title">
                  <input
                    type="text"
                    value={form.seo.metaTitle}
                    onChange={(e) => {
                      metaTitleLocked.current = true;
                      setSeoField("metaTitle", e.target.value);
                    }}
                    placeholder="Defaults to hero heading + brand"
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
                    placeholder="Defaults to the start of the intro content"
                    className={inputClass}
                  />
                  <p className={`mt-1 text-xs ${charColor(form.seo.metaDescription.length, 140, 160)}`}>
                    {form.seo.metaDescription.length}/160 characters
                    {form.seo.metaDescription.length > 160 ? " — too long" : ""}
                  </p>
                </Field>

                <GooglePreview
                  title={form.seo.metaTitle || form.heroHeading}
                  description={form.seo.metaDescription || stripHtml(form.introBody).slice(0, 160)}
                  url={form.seo.canonicalUrl || `${siteConfig.siteUrl}/${slugPreview}`}
                />

                <Field label="Canonical URL">
                  <input
                    type="url"
                    value={form.seo.canonicalUrl}
                    onChange={(e) => {
                      canonicalLocked.current = true;
                      setSeoField("canonicalUrl", e.target.value);
                    }}
                    placeholder="Auto-filled from city"
                    className={inputClass}
                  />
                </Field>

                <Field label="Meta keywords" hint="Comma-separated">
                  <input
                    type="text"
                    value={form.seo.keywords}
                    onChange={(e) => setSeoField("keywords", e.target.value)}
                    placeholder="toronto immigration consultant, toronto rcic"
                    className={inputClass}
                  />
                </Field>

                <div className="border-t border-zinc-100 pt-5">
                  <p className="mb-3 text-sm font-medium text-zinc-700">Open Graph</p>
                  <div className="space-y-4">
                    <Field label="OG title">
                      <input
                        type="text"
                        value={form.seo.ogTitle}
                        onChange={(e) => setSeoField("ogTitle", e.target.value)}
                        placeholder="Defaults to meta title"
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
                    <Field label="OG image" hint="1200×630 recommended for social sharing">
                      <ImageUpload
                        value={form.seo.ogImage}
                        onChange={(url) => setSeoField("ogImage", url)}
                        folder="locations/og"
                        aspectHint="1200×630"
                      />
                    </Field>
                  </div>
                </div>

                <div className="border-t border-zinc-100 pt-5 space-y-3">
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
                </div>
              </div>
            )}

            {/* ── Settings tab ── */}
            {tab === "settings" && (
              <div className="space-y-5">
                <Field label="Status">
                  <select
                    value={form.status}
                    onChange={(e) => setField("status", e.target.value as LocationStatus)}
                    className={inputClass}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                  <p className="mt-1 text-xs text-zinc-400">
                    Only published locations appear in the homepage service areas section, the sitemap, and are reachable at their URL.
                  </p>
                </Field>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-64 shrink-0 space-y-4">
          {/* Publish card */}
          <div className="rounded-lg border border-zinc-200 bg-white p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">Publish</p>
            <div className="space-y-2">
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

            <div className="mt-3 border-t border-zinc-100 pt-3">
              <p className="text-xs text-zinc-500">
                Status:{" "}
                <span className="font-medium capitalize text-zinc-700">{form.status}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
