"use client";

import Link from "next/link";
import { FormIcon, EditIcon, ExternalLinkIcon } from "@/components/admin/icons";

// Kept as a plain client-side constant (not imported from lib/form-store) so
// this client component never pulls the MongoDB driver into the browser bundle.
const FORMS: { slug: string; label: string }[] = [
  { slug: "contact", label: "Contact Form" },
];

const FORM_META: Record<string, { description: string; usedOn: string[] }> = {
  contact: {
    description: "Fields shown on the homepage, About, and Contact page contact forms.",
    usedOn: ["/", "/about", "/contact"],
  },
};

export default function FormsListPage() {
  const forms = FORMS;

  return (
    <div className="px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-zinc-900">Forms</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Add, remove, reorder, and relabel the fields on the site&apos;s forms. Changes take effect immediately.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {forms.map((form) => {
          const meta = FORM_META[form.slug];
          return (
            <div
              key={form.slug}
              className="group relative rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:shadow-md hover:border-zinc-300"
            >
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                <FormIcon size={18} className="text-red-600" />
              </div>
              <h2 className="text-sm font-semibold text-zinc-900">{form.label}</h2>
              <p className="mt-1 text-xs text-zinc-500 leading-relaxed">
                {meta?.description ?? "Field builder for this form."}
              </p>
              {meta && (
                <p className="mt-2 text-[11px] text-zinc-400">Used on: {meta.usedOn.join(", ")}</p>
              )}
              <div className="mt-5 flex items-center gap-3">
                <Link
                  href={`/admin/forms/${form.slug}`}
                  className="flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-700"
                >
                  <EditIcon size={12} />
                  Edit Fields
                </Link>
                {meta && (
                  <Link
                    href={meta.usedOn[0]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50"
                  >
                    <ExternalLinkIcon size={12} />
                    View Page
                  </Link>
                )}
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-xl opacity-0 group-hover:opacity-100 transition-opacity bg-red-500" />
            </div>
          );
        })}
      </div>

      <div className="mt-8 rounded-lg border border-blue-100 bg-blue-50 px-5 py-4">
        <p className="text-sm text-blue-700">
          <strong>Tip:</strong> The Free Assessment form isn&apos;t listed here — it has many
          conditional fields that depend on each other and is managed separately by a developer.
        </p>
      </div>
    </div>
  );
}
