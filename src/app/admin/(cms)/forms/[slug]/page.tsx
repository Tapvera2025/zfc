"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  SaveIcon, ExternalLinkIcon, RefreshIcon, CheckIcon, PlusIcon, TrashIcon,
} from "@/components/admin/icons";
import type { FormDefinition, FormField, FormFieldType } from "@/lib/form-store";

const FORM_META: Record<string, { label: string; previewHref: string }> = {
  contact: { label: "Contact Form", previewHref: "/contact" },
};

const FIELD_TYPES: { value: FormFieldType; label: string }[] = [
  { value: "text",     label: "Text" },
  { value: "email",    label: "Email" },
  { value: "tel",      label: "Phone" },
  { value: "textarea", label: "Textarea" },
  { value: "select",   label: "Dropdown" },
  { value: "checkbox", label: "Checkbox" },
  { value: "file",     label: "File upload" },
];

function slugifyId(label: string, taken: Set<string>): string {
  const base = label
    .trim()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr: string) => chr.toUpperCase())
    .replace(/[^a-zA-Z0-9]/g, "")
    .replace(/^[A-Z]/, (c) => c.toLowerCase()) || "field";
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}${n}`)) n++;
  return `${base}${n}`;
}

const inputCls =
  "block w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100";
const labelCls = "mb-1 block text-xs font-medium text-zinc-600";

function FieldRow({
  field, index, total, onChange, onRemove, onMove,
}: {
  field: FormField;
  index: number;
  total: number;
  onChange: (next: FormField) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-500">Field {index + 1}</span>
        <div className="flex items-center gap-1">
          <button onClick={() => onMove(-1)} disabled={index === 0}
            className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-zinc-700 disabled:opacity-20">▲</button>
          <button onClick={() => onMove(1)} disabled={index === total - 1}
            className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-zinc-700 disabled:opacity-20">▼</button>
          <button onClick={onRemove}
            className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600" title="Remove field">
            <TrashIcon size={13} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Label</label>
          <input
            className={inputCls}
            value={field.label}
            onChange={(e) => onChange({ ...field, label: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Type</label>
          <select
            className={inputCls}
            value={field.type}
            onChange={(e) => onChange({ ...field, type: e.target.value as FormFieldType })}
          >
            {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>

        <div>
          <label className={labelCls}>
            Field ID <span className="font-normal text-zinc-400">(submission data key)</span>
          </label>
          <input
            className={`${inputCls} font-mono`}
            value={field.id}
            onChange={(e) => onChange({ ...field, id: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Width</label>
          <select
            className={inputCls}
            value={field.width ?? "full"}
            onChange={(e) => onChange({ ...field, width: e.target.value as "full" | "half" })}
          >
            <option value="full">Full width</option>
            <option value="half">Half width (pairs with next half field)</option>
          </select>
        </div>
      </div>

      {field.type === "select" && (
        <div className="mt-3">
          <label className={labelCls}>Options (comma-separated)</label>
          <input
            className={inputCls}
            value={(field.options ?? []).join(", ")}
            onChange={(e) => onChange({
              ...field,
              options: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
            })}
          />
        </div>
      )}

      {field.type === "file" ? (
        <p className="mt-3 text-[11px] text-zinc-400">File fields are always optional.</p>
      ) : (
        <label className="mt-3 flex items-center gap-2 text-xs text-zinc-600">
          <input
            type="checkbox"
            checked={field.required}
            onChange={(e) => onChange({ ...field, required: e.target.checked })}
            className="h-3.5 w-3.5 rounded border-zinc-300 text-red-600 focus:ring-red-200"
          />
          Required field
        </label>
      )}
    </div>
  );
}

export default function FormEditorPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params.slug;
  const meta = FORM_META[slug];

  const [def,     setDef]     = useState<FormDefinition | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [error,   setError]   = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch(`/api/forms/${slug}`);
      const json = await res.json();
      if (json.success) setDef(json.data as FormDefinition);
      else setError("Unknown form.");
    } catch {
      setError("Failed to load form.");
    }
    setLoading(false);
  }, [slug]);

  useEffect(() => { load(); }, [load]);

  if (!meta) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <p className="text-2xl">🤔</p>
        <p className="mt-3 text-sm text-zinc-500">Unknown form slug: <code>{slug}</code></p>
        <button onClick={() => router.back()} className="mt-4 text-sm text-red-600 hover:underline">← Go back</button>
      </div>
    );
  }

  function updateField(i: number, next: FormField) {
    if (!def) return;
    setDef({ ...def, fields: def.fields.map((f, idx) => (idx === i ? next : f)) });
    setSaved(false);
  }

  function removeField(i: number) {
    if (!def) return;
    setDef({ ...def, fields: def.fields.filter((_, idx) => idx !== i) });
    setSaved(false);
  }

  function moveField(i: number, dir: -1 | 1) {
    if (!def) return;
    const j = i + dir;
    if (j < 0 || j >= def.fields.length) return;
    const fields = [...def.fields];
    [fields[i], fields[j]] = [fields[j], fields[i]];
    setDef({ ...def, fields });
    setSaved(false);
  }

  function addField() {
    if (!def) return;
    const taken = new Set(def.fields.map((f) => f.id));
    const id = slugifyId("New Field", taken);
    setDef({
      ...def,
      fields: [...def.fields, { id, type: "text", label: "New Field", required: false, width: "full" }],
    });
    setSaved(false);
  }

  async function handleSave() {
    if (!def) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/forms/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(def),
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
          <button
            onClick={() => router.back()}
            className="mb-2 text-xs text-zinc-400 hover:text-zinc-700 transition-colors"
          >
            ← Forms
          </button>
          <h1 className="text-2xl font-semibold text-zinc-900">{meta.label}</h1>
          <p className="mt-1 text-sm text-zinc-500">Add, remove, reorder, and edit the fields on this form.</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={meta.previewHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 transition-colors"
          >
            <ExternalLinkIcon size={14} />
            Preview
          </Link>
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
            disabled={saving || loading || !def}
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
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {saved && (
        <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 flex items-center gap-2">
          <CheckIcon size={14} />
          Changes saved successfully! The form has been updated everywhere it&apos;s used.
        </div>
      )}

      {loading || !def ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <RefreshIcon size={24} className="animate-spin text-zinc-400" />
            <p className="text-sm text-zinc-400">Loading form…</p>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Form-level settings */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400 border-b border-zinc-100 pb-2">
              Form Settings
            </h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-zinc-700">Submit Button Text</label>
                <input
                  className={inputCls}
                  value={def.submitButtonText}
                  onChange={(e) => { setDef({ ...def, submitButtonText: e.target.value }); setSaved(false); }}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-zinc-700">Success Message</label>
                <input
                  className={inputCls}
                  value={def.successMessage}
                  onChange={(e) => { setDef({ ...def, successMessage: e.target.value }); setSaved(false); }}
                />
              </div>
            </div>
          </div>

          {/* Fields */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400 border-b border-zinc-100 pb-2">
              Fields
            </h3>
            <div className="space-y-3">
              {def.fields.map((field, i) => (
                <FieldRow
                  key={i}
                  field={field}
                  index={i}
                  total={def.fields.length}
                  onChange={(next) => updateField(i, next)}
                  onRemove={() => removeField(i)}
                  onMove={(dir) => moveField(i, dir)}
                />
              ))}
            </div>
            <button
              onClick={addField}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-zinc-300 px-3 py-2 text-xs text-zinc-500 hover:border-red-300 hover:text-red-600 transition-colors"
            >
              <PlusIcon size={12} />
              Add field
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
