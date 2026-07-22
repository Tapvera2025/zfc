"use client";

import DynamicForm from "@/components/forms/DynamicForm";

interface ContactFormCardProps {
  /** Tags submissions with the page they came from, e.g. "/toronto". */
  sourcePage?: string;
  /** Pre-fills the City field — handy on a location page. */
  prefillCity?: string;
}

export default function ContactFormCard({ sourcePage, prefillCity }: ContactFormCardProps = {}) {
  return (
    <div className="zfc-cf-card">
      <DynamicForm
        slug="contact"
        classPrefix="zfc-cf-card"
        extraData={sourcePage ? { sourcePage } : undefined}
        defaults={prefillCity ? { city: prefillCity } : undefined}
      />
    </div>
  );
}
