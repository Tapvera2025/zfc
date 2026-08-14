"use client";

import { useEffect, useState } from "react";
import type { FormDefinition, FormField } from "@/lib/form-store";
import FormToast from "@/components/common/FormToast";

type SubmitState = "idle" | "loading" | "success" | "error";
type Values = Record<string, string | boolean>;

interface DynamicFormProps {
  /** Form definition slug, e.g. "contact". */
  slug: string;
  /** BEM block prefix for CSS classes, e.g. "zfc-contact" or "zfc-cf-card" —
   *  matches the existing per-instance stylesheets exactly. */
  classPrefix: string;
  /** Extra key/value pairs merged into every submission (e.g. sourcePage). */
  extraData?: Record<string, unknown>;
  /** Optional per-field default value (e.g. prefill city on a location page). */
  defaults?: Record<string, string>;
  /** Field IDs to hide on this particular instance of the form (e.g. some
   *  pages show the NDA checkbox, others don't, even though it's the same
   *  underlying form definition). Excluded fields are never required. */
  excludeFieldIds?: string[];
}

function emptyValue(field: FormField): string | boolean {
  return field.type === "checkbox" ? false : (field.type === "file" ? "" : "");
}

/** Groups fields into rows: consecutive "half" fields pair up, everything
 *  else (including a lone unpaired "half") is its own row. */
function groupIntoRows(fields: FormField[]): FormField[][] {
  const rows: FormField[][] = [];
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i];
    if (field.width === "half" && fields[i + 1]?.width === "half") {
      rows.push([field, fields[i + 1]]);
      i++;
    } else {
      rows.push([field]);
    }
  }
  return rows;
}

export default function DynamicForm({ slug, classPrefix, extraData, defaults, excludeFieldIds }: DynamicFormProps) {
  const [def, setDef] = useState<FormDefinition | null>(null);
  const [values, setValues] = useState<Values>({});
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/forms/${slug}`)
      .then((r) => r.json())
      .then((json) => {
        if (cancelled || !json.success) return;
        const definition = json.data as FormDefinition;
        setDef(definition);
        const initial: Values = {};
        for (const f of definition.fields) {
          initial[f.id] = defaults?.[f.id] ?? emptyValue(f);
        }
        setValues(initial);
      })
      .catch(() => {});
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  function handleFieldChange(id: string, value: string | boolean) {
    setValues((prev) => ({ ...prev, [id]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!def) return;

    const missingFields = def.fields
      .filter((f) => {
        if (!f.required || excludeFieldIds?.includes(f.id)) return false;
        const v = values[f.id];
        return typeof v === "boolean" ? !v : !String(v ?? "").trim();
      })
      .map((f) => f.label);

    if (missingFields.length > 0) {
      setErrorMsg(`Please fill in the following required fields: ${missingFields.join(", ")}.`);
      return;
    }

    setSubmitState("loading");
    try {
      const res = await fetch("/api/form-submission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType: slug,
          data: extraData ? { ...values, ...extraData } : values,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (json.success) {
        setSubmitState("success");
        const reset: Values = {};
        for (const f of def.fields) reset[f.id] = defaults?.[f.id] ?? emptyValue(f);
        setValues(reset);
        setTimeout(() => setSubmitState("idle"), 4000);
      } else {
        setSubmitState("error");
        setErrorMsg(json.message || "Something went wrong. Please try again.");
      }
    } catch {
      setSubmitState("error");
      setErrorMsg("Could not reach the server. Please check your connection and try again.");
    }
  }

  if (!def) return null;

  const activeFields = excludeFieldIds
    ? def.fields.filter((f) => !excludeFieldIds.includes(f.id))
    : def.fields;

  const rows = groupIntoRows(activeFields.filter((f) => f.type !== "file" && f.type !== "checkbox"));
  const fileField      = activeFields.find((f) => f.type === "file");
  const checkboxFields = activeFields.filter((f) => f.type === "checkbox");

  function renderInput(field: FormField) {
    const value = values[field.id];
    const commonProps = {
      name: field.id,
      className: `${classPrefix}__input`,
      required: field.required,
    };

    if (field.type === "textarea") {
      return (
        <textarea
          {...commonProps}
          placeholder={field.label}
          value={String(value ?? "")}
          onChange={(e) => handleFieldChange(field.id, e.target.value)}
          className={`${classPrefix}__textarea`}
          rows={3}
        />
      );
    }

    if (field.type === "select") {
      return (
        <select
          {...commonProps}
          value={String(value ?? "")}
          onChange={(e) => handleFieldChange(field.id, e.target.value)}
        >
          <option value="">{field.label}</option>
          {(field.options ?? []).map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      );
    }

    return (
      <input
        {...commonProps}
        type={field.type}
        placeholder={field.label}
        value={String(value ?? "")}
        onChange={(e) => handleFieldChange(field.id, e.target.value)}
      />
    );
  }

  return (
    <form className={`${classPrefix}__form`} onSubmit={handleSubmit}>
      {rows.map((row, i) => (
        row.length === 2 ? (
          <div key={i} className={`${classPrefix}__field-row`}>
            {row.map((field) => (
              <div key={field.id} className={`${classPrefix}__field`}>
                {renderInput(field)}
              </div>
            ))}
          </div>
        ) : (
          <div key={i} className={`${classPrefix}__field`}>
            {renderInput(row[0])}
          </div>
        )
      ))}

      {fileField && (
        <>
          <label className={`${classPrefix}__upload`} htmlFor={`${classPrefix}-${fileField.id}`}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="16 16 12 12 8 16" />
              <line x1="12" y1="12" x2="12" y2="21" />
              <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
            </svg>
            <span>{fileField.label}</span>
            <input id={`${classPrefix}-${fileField.id}`} type="file" className={`${classPrefix}__file-input`} />
          </label>
          <p className={`${classPrefix}__attach-note`}>
            Attach file. File size of your documents should not exceed 10MB
          </p>
        </>
      )}

      {checkboxFields.map((field) => (
        <label key={field.id} className={`${classPrefix}__nda`}>
          <input
            type="checkbox"
            checked={Boolean(values[field.id])}
            onChange={(e) => handleFieldChange(field.id, e.target.checked)}
            className={`${classPrefix}__checkbox`}
          />
          <span>{field.label}</span>
        </label>
      ))}

      <button type="submit" className={`${classPrefix}__submit`} disabled={submitState === "loading"}>
        {submitState === "loading" ? "SENDING…" :
         submitState === "success" ? "✓ SUBMITTED!" :
         submitState === "error"   ? "✗ TRY AGAIN" :
         def.submitButtonText}
      </button>

      {submitState === "success" && (
        <p style={{ color: "#16a34a", fontSize: "13px", marginTop: "8px" }}>
          {def.successMessage}
        </p>
      )}

      {errorMsg && (
        <FormToast
          message={errorMsg}
          onDismiss={() => { setErrorMsg(null); if (submitState === "error") setSubmitState("idle"); }}
        />
      )}
    </form>
  );
}
