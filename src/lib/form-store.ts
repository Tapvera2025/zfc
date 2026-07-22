import { getDb } from "./mongodb";

/**
 * Form field builder — backs the site's contact-style forms (currently just
 * "contact", used by both the homepage/About embedded form and the /contact
 * page's standalone form card, which share an identical field set).
 *
 * Deliberately NOT used for the Free Assessment form: that form has ~50
 * fields across 13 sections with real conditional show/hide logic (spouse
 * fields only when married, language-test score fields only when a test was
 * taken, etc.) and cross-field validation (email confirmation match). A
 * generic field-list builder can't reproduce that without becoming a much
 * larger conditional-logic engine, so that form's fields stay hardcoded in
 * FreeAssessmentForm.tsx for now — only its surrounding heading/intro copy
 * is CMS-editable (via page-content-store's "free-assessment" page).
 */

export type FormFieldType = "text" | "email" | "tel" | "textarea" | "select" | "checkbox" | "file";

export interface FormField {
  /** Stable key — becomes the submission data key. Keep this unchanged for
   *  the "contact" form if possible; renaming is safe, deleting is fine too
   *  since submissions just store whatever was present at submit time. */
  id: string;
  type: FormFieldType;
  label: string;
  required: boolean;
  options?: string[];        // "select" only
  width?: "full" | "half";   // "half" fields pair up two-per-row, like City/Postcode
}

export interface FormDefinition {
  slug: string;
  title: string;
  fields: FormField[];
  submitButtonText: string;
  successMessage: string;
}

async function col() {
  const db = await getDb();
  return db.collection("forms");
}

const FORM_DEFAULTS: Record<string, FormDefinition> = {
  contact: {
    slug: "contact",
    title: "Contact Form",
    fields: [
      { id: "contactName", type: "text",     label: "Contact name",                                 required: true,  width: "full" },
      { id: "street",      type: "text",     label: "Street",                                        required: false, width: "full" },
      { id: "city",        type: "text",     label: "City",                                          required: false, width: "half" },
      { id: "postcode",    type: "text",     label: "Postcode",                                      required: false, width: "half" },
      { id: "phone",       type: "tel",      label: "Contact Phone",                                 required: false, width: "full" },
      { id: "email",       type: "email",    label: "E-mail",                                        required: true,  width: "full" },
      { id: "message",     type: "textarea", label: "Let's talk about your idea",                    required: false, width: "full" },
      { id: "file",        type: "file",     label: "Upload Additional file",                        required: false, width: "full" },
      { id: "nda",         type: "checkbox", label: "I want to protect my data by signing an NDA",   required: false, width: "full" },
    ],
    submitButtonText: "SUBMIT",
    successMessage: "Thank you! Your message has been sent. We'll be in touch soon.",
  },
};

export function listForms(): { slug: string; label: string }[] {
  return [{ slug: "contact", label: "Contact Form" }];
}

export async function getFormDefinition(slug: string): Promise<FormDefinition> {
  const defaults = FORM_DEFAULTS[slug];
  if (!defaults) throw new Error(`Unknown form slug: ${slug}`);

  try {
    const c   = await col();
    const doc = await c.findOne({ slug }, { projection: { _id: 0 } });
    if (!doc) {
      c.insertOne({ ...defaults }).catch(() => {});
      return defaults;
    }
    return doc as unknown as FormDefinition;
  } catch (err) {
    console.error(`[form-store] MongoDB unavailable, using defaults for "${slug}":`, err);
    return defaults;
  }
}

export async function setFormDefinition(slug: string, def: Omit<FormDefinition, "slug">): Promise<void> {
  if (!FORM_DEFAULTS[slug]) throw new Error(`Unknown form slug: ${slug}`);
  const c = await col();
  await c.updateOne({ slug }, { $set: { slug, ...def } }, { upsert: true });
}
