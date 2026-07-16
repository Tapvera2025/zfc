"use client";

import { useEffect, useState, useCallback, Fragment } from "react";
import { TrashIcon } from "@/components/admin/icons";
import { useToast } from "@/components/admin/toast";

type SubmissionStatus = "new" | "read" | "archived";

type Submission = {
  id: string;
  formType: string;
  data: Record<string, unknown>;
  submittedAt: string;
  status: SubmissionStatus;
};

const STATUS_COLORS: Record<SubmissionStatus, string> = {
  new:      "bg-red-100 text-red-700",
  read:     "bg-zinc-100 text-zinc-600",
  archived: "bg-yellow-100 text-yellow-700",
};

const FORM_TYPE_LABELS: Record<string, string> = {
  contact:      "Get in Touch",
  consultation: "Consultation",
  quote:        "Quote Request",
};

type PaymentStatus = "pending" | "approved" | "declined";

const PAYMENT_COLORS: Record<PaymentStatus, string> = {
  pending:  "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  declined: "bg-red-100 text-red-700",
};

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  pending:  "Payment Pending",
  approved: "Payment Approved",
  declined: "Payment Declined",
};

function label(type: string) {
  return FORM_TYPE_LABELS[type] ?? type.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function isPdfUrl(url: string): boolean {
  // Cloudinary PDFs: resource_type=raw or format=pdf in URL path, or ends with .pdf
  return /\.pdf($|\?)/i.test(url) || url.includes("/raw/upload/") || url.includes("f_pdf");
}

function ReceiptPreview({ url, onClick }: { url: string; onClick: (e: React.MouseEvent) => void }) {
  const [expanded, setExpanded] = useState(false);
  const pdf = isPdfUrl(url);

  if (pdf) {
    return (
      <div className="bg-zinc-50 px-4 py-3" onClick={onClick}>
        <p className="mb-2 text-xs font-semibold text-zinc-400 uppercase tracking-wide">Receipt Preview</p>
        <iframe
          src={url}
          title="Payment Receipt"
          className="w-full rounded border border-zinc-200 bg-white"
          style={{ height: "480px" }}
        />
      </div>
    );
  }

  return (
    <div className="bg-zinc-50 px-4 py-3" onClick={onClick}>
      <p className="mb-2 text-xs font-semibold text-zinc-400 uppercase tracking-wide">Receipt Preview</p>
      <div
        className={`relative overflow-hidden rounded border border-zinc-200 bg-white cursor-pointer transition-all ${expanded ? "" : "max-h-72"}`}
        onClick={(e) => { e.stopPropagation(); setExpanded((v) => !v); }}
        title={expanded ? "Click to collapse" : "Click to expand"}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt="Payment Receipt"
          className="w-full object-contain"
          style={{ display: "block" }}
        />
        {!expanded && (
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-center bg-gradient-to-t from-white/90 to-transparent pb-2 pt-8">
            <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-semibold text-white shadow">Click to expand ↕</span>
          </div>
        )}
        {expanded && (
          <div className="absolute inset-x-0 top-0 flex justify-center pt-2">
            <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-semibold text-white shadow opacity-70">Click to collapse ↕</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SubmissionsPage() {
  const toast = useToast();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [formType, setFormType] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<SubmissionStatus | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [deciding, setDeciding] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const url = formType !== "all" ? `/api/form-submission?formType=${formType}` : "/api/form-submission";
    const res = await fetch(url);
    const json = await res.json();
    if (json.success) {
      setSubmissions(json.data.submissions);
      setTypes(json.data.types);
    }
    setLoading(false);
  }, [formType]);

  useEffect(() => { load(); }, [load]);

  async function setStatus(id: string, status: SubmissionStatus) {
    await fetch("/api/form-submission", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    setSubmissions((prev) => prev.map((s) => s.id === id ? { ...s, status } : s));
  }

  async function decidePayment(id: string, decision: "approved" | "declined") {
    const ok = await toast.confirm({
      message: `${decision === "approved" ? "Approve" : "Decline"} this payment? The user will be notified by email.`,
      confirmLabel: decision === "approved" ? "Approve" : "Decline",
      danger: decision === "declined",
    });
    if (!ok) return;

    setDeciding(id);
    try {
      const res = await fetch("/api/form-submission/payment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, decision }),
      });
      const json = await res.json();
      if (json.success) {
        setSubmissions((prev) =>
          prev.map((s) =>
            s.id === id ? { ...s, data: { ...s.data, paymentStatus: decision } } : s
          )
        );
        toast.success(decision === "approved" ? "Payment approved." : "Payment declined.");
      } else {
        toast.error(json.message || "Failed to update payment status.");
      }
    } catch {
      toast.error("Failed to update payment status.");
    } finally {
      setDeciding(null);
    }
  }

  async function remove(id: string) {
    const ok = await toast.confirm({
      message: "Delete this submission? This cannot be undone.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;

    await fetch("/api/form-submission", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setSubmissions((prev) => prev.filter((s) => s.id !== id));
    toast.success("Submission deleted.");
  }

  const filtered = submissions.filter((s) =>
    statusFilter === "all" ? true : s.status === statusFilter
  );

  const counts = {
    all:      submissions.length,
    new:      submissions.filter((s) => s.status === "new").length,
    read:     submissions.filter((s) => s.status === "read").length,
    archived: submissions.filter((s) => s.status === "archived").length,
  };

  return (
    <div className="px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-zinc-900">Form Submissions</h1>
        <p className="mt-1 text-sm text-zinc-500">
          All submissions from forms across the website.
        </p>
      </div>

      {/* Form type tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {["all", ...types].map((t) => (
          <button
            key={t}
            onClick={() => { setFormType(t); setExpanded(null); }}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors border ${
              formType === t
                ? "bg-zinc-900 text-white border-zinc-900"
                : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50"
            }`}
          >
            {t === "all" ? "All Forms" : label(t)}
          </button>
        ))}
        <button
          onClick={load}
          className="ml-auto rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-600 hover:bg-zinc-50 transition-colors"
        >
          ↻ Refresh
        </button>
      </div>

      {/* Status filter chips */}
      <div className="mb-6 flex flex-wrap gap-2">
        {(["all", "new", "read", "archived"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-4 py-1 text-xs font-semibold transition-colors ${
              statusFilter === s
                ? "bg-red-600 text-white"
                : "bg-white border border-zinc-200 text-zinc-500 hover:bg-zinc-50"
            }`}
          >
            {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            <span className="ml-1 opacity-75">({counts[s]})</span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-sm text-zinc-400">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-3xl">📋</p>
            <p className="mt-3 text-sm font-medium text-zinc-500">No submissions yet</p>
            <p className="text-xs text-zinc-400">Form submissions will appear here.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                <th className="px-5 py-3">Form</th>
                <th className="px-5 py-3">Name / Details</th>
                <th className="px-5 py-3 whitespace-nowrap">Submitted</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((sub) => (
                <Fragment key={sub.id}>
                  <tr
                    className="group hover:bg-zinc-50 transition-colors cursor-pointer"
                    onClick={() => setExpanded(expanded === sub.id ? null : sub.id)}
                  >
                    <td className="px-5 py-4">
                      <div className="flex flex-col items-start gap-1">
                        <span className="rounded-full bg-blue-50 text-blue-700 px-2 py-0.5 text-xs font-semibold">
                          {label(sub.formType)}
                        </span>
                        {typeof sub.data.paymentStatus === "string" && (
                          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${PAYMENT_COLORS[sub.data.paymentStatus as PaymentStatus] ?? "bg-zinc-100 text-zinc-600"}`}>
                            {PAYMENT_LABELS[sub.data.paymentStatus as PaymentStatus] ?? String(sub.data.paymentStatus)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-zinc-800 font-medium">
                      {String(
                        sub.data.name ??
                        sub.data.contactName ??
                        (sub.data.firstName
                          ? `${sub.data.firstName}${sub.data.lastName ? " " + sub.data.lastName : ""}`
                          : undefined) ??
                        sub.data.email ??
                        "—"
                      )}
                    </td>
                    <td className="px-5 py-4 text-zinc-400 whitespace-nowrap text-xs">
                      {new Date(sub.submittedAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={sub.status}
                        onChange={(e) => { e.stopPropagation(); setStatus(sub.id, e.target.value as SubmissionStatus); }}
                        onClick={(e) => e.stopPropagation()}
                        className={`rounded-full px-3 py-1 text-xs font-semibold border-0 cursor-pointer ${STATUS_COLORS[sub.status]}`}
                      >
                        <option value="new">New</option>
                        <option value="read">Read</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); remove(sub.id); }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete"
                      >
                        <TrashIcon size={14} />
                      </button>
                    </td>
                  </tr>
                  {/* Expanded row — shows all field data */}
                  {expanded === sub.id && (
                    <tr className="bg-zinc-50">
                      <td colSpan={5} className="px-5 py-4">
                         {/* Payment verification panel */}
                        {typeof sub.data.receiptUrl === "string" && sub.data.receiptUrl && (
                          <div className="mb-4 rounded-lg border border-zinc-200 bg-white overflow-hidden">
                            {/* Header row */}
                            <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-zinc-100">
                              <div className="flex flex-col">
                                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Payment Verification</p>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                  <span className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ${PAYMENT_COLORS[(sub.data.paymentStatus as PaymentStatus) ?? "pending"] ?? "bg-zinc-100 text-zinc-600"}`}>
                                    {PAYMENT_LABELS[(sub.data.paymentStatus as PaymentStatus) ?? "pending"] ?? "Unknown"}
                                  </span>
                                  {typeof sub.data.paymentMethod === "string" && sub.data.paymentMethod && (
                                    <span className="w-fit rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-600">
                                      via {sub.data.paymentMethod}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <a
                                href={String(sub.data.receiptUrl)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors"
                              >
                                Open in New Tab ↗
                              </a>
                              {sub.data.paymentStatus === "pending" && (
                                <div className="ml-auto flex gap-2">
                                  <button
                                    onClick={(e) => { e.stopPropagation(); decidePayment(sub.id, "approved"); }}
                                    disabled={deciding === sub.id}
                                    className="rounded-md bg-green-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
                                  >
                                    {deciding === sub.id ? "…" : "✓ Approve"}
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); decidePayment(sub.id, "declined"); }}
                                    disabled={deciding === sub.id}
                                    className="rounded-md bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
                                  >
                                    {deciding === sub.id ? "…" : "✕ Disapprove"}
                                  </button>
                                </div>
                              )}
                            </div>
                            {/* Receipt preview */}
                            <ReceiptPreview url={String(sub.data.receiptUrl)} onClick={(e) => e.stopPropagation()} />
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-x-8 gap-y-2 md:grid-cols-3">
                          {Object.entries(sub.data)
                            .filter(([key]) => key !== "receiptUrl") // already shown in preview panel
                            .map(([key, val]) => (
                            <div key={key}>
                              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                                {key.replace(/([A-Z])/g, " $1").trim()}
                              </p>
                              <p className="mt-0.5 text-sm text-zinc-700 break-words">
                                {Array.isArray(val) ? val.join(", ") : String(val ?? "—")}
                              </p>
                            </div>
                          ))}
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
