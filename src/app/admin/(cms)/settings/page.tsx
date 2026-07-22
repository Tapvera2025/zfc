"use client";

import { useCallback, useEffect, useState } from "react";
import { SaveIcon, RefreshIcon, CheckIcon } from "@/components/admin/icons";
import { ImageUpload } from "@/components/admin/image-upload";
import type { SiteSettings } from "@/lib/site-settings-defaults";
import { DEFAULT_SETTINGS } from "@/lib/site-settings-defaults";

const inputCls =
  "block w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <label className="mb-1.5 block text-sm font-medium text-zinc-700">{label}</label>
      {hint && <p className="mb-2 text-xs text-zinc-400">{hint}</p>}
      {children}
    </div>
  );
}

export default function SiteSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [error,   setError]   = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch("/api/settings");
      const json = await res.json();
      if (json.success) setSettings(json.data as SiteSettings);
    } catch {
      setError("Failed to load settings.");
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function set<K extends keyof SiteSettings>(section: K, patch: Partial<SiteSettings[K]>) {
    setSettings((prev) => ({ ...prev, [section]: { ...prev[section], ...patch } }));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (json.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        setError("Save failed. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    }
    setSaving(false);
  }

  return (
    <div className="px-8 py-8 max-w-3xl">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Site Settings</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Contact info, CTA, logos, and footer text shown across every page — the navbar, header, and footer.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={load}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 transition-colors disabled:opacity-50"
            title="Reload from server"
          >
            <RefreshIcon size={14} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="flex items-center gap-1.5 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {saving ? (
              <RefreshIcon size={14} className="animate-spin" />
            ) : saved ? (
              <CheckIcon size={14} />
            ) : (
              <SaveIcon size={14} />
            )}
            {saving ? "Saving…" : saved ? "Saved!" : "Save Changes"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}
      {saved && (
        <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 flex items-center gap-2">
          <CheckIcon size={14} />
          Changes saved successfully! Every page picks this up immediately.
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <RefreshIcon size={24} className="animate-spin text-zinc-400" />
            <p className="text-sm text-zinc-400">Loading settings…</p>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400 border-b border-zinc-100 pb-2">
              Contact Info
            </h3>
            <Field label="Phone Number">
              <input className={inputCls} value={settings.contact.phone}
                onChange={(e) => set("contact", { phone: e.target.value })} />
            </Field>
            <Field label="Email Address">
              <input className={inputCls} value={settings.contact.email}
                onChange={(e) => set("contact", { email: e.target.value })} />
            </Field>
            <Field label="Office Address">
              <input className={inputCls} value={settings.contact.address}
                onChange={(e) => set("contact", { address: e.target.value })} />
            </Field>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400 border-b border-zinc-100 pb-2">
              Header CTA Button
            </h3>
            <Field label="Button Text">
              <input className={inputCls} value={settings.cta.text}
                onChange={(e) => set("cta", { text: e.target.value })} />
            </Field>
            <Field label="Button Link">
              <input className={inputCls} value={settings.cta.href}
                onChange={(e) => set("cta", { href: e.target.value })} />
            </Field>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400 border-b border-zinc-100 pb-2">
              Logos
            </h3>
            <Field label="Navbar / Header Logo">
              <ImageUpload value={settings.logo.nav} folder="site"
                onChange={(v) => set("logo", { nav: v })} />
            </Field>
            <Field label="Footer Logo">
              <ImageUpload value={settings.logo.footer} folder="site"
                onChange={(v) => set("logo", { footer: v })} />
            </Field>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400 border-b border-zinc-100 pb-2">
              Footer
            </h3>
            <Field label="Tagline" hint="Use \n for line breaks.">
              <textarea className={inputCls} rows={2} value={settings.footer.tagline}
                onChange={(e) => set("footer", { tagline: e.target.value })} />
            </Field>
            <Field label="Description" hint="Use \n for line breaks.">
              <textarea className={inputCls} rows={2} value={settings.footer.description}
                onChange={(e) => set("footer", { description: e.target.value })} />
            </Field>
            <Field label="Newsletter Heading">
              <input className={inputCls} value={settings.footer.newsletterHeading}
                onChange={(e) => set("footer", { newsletterHeading: e.target.value })} />
            </Field>
            <Field label="Newsletter Sub-text">
              <input className={inputCls} value={settings.footer.newsletterSub}
                onChange={(e) => set("footer", { newsletterSub: e.target.value })} />
            </Field>
            <Field label="Copyright Text">
              <input className={inputCls} value={settings.footer.copyright}
                onChange={(e) => set("footer", { copyright: e.target.value })} />
            </Field>
          </div>

          <div className="rounded-lg border border-blue-100 bg-blue-50 px-5 py-4">
            <p className="text-sm text-blue-700">
              <strong>Note:</strong> The main navigation menu links (Home, About, Services, etc.) aren&apos;t
              editable here — changing site navigation structure still requires a developer.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
