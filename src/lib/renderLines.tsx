import { Fragment } from "react";

/** Renders "\n"-separated text as separate lines joined by <br />. Shared by
 *  any CMS-driven copy that needs to preserve manual line breaks entered as
 *  plain text (e.g. Contact page headings, Footer tagline). */
export function renderLines(text: string) {
  return text.split("\n").map((line, i, arr) => (
    <Fragment key={i}>
      {line}
      {i < arr.length - 1 && <br />}
    </Fragment>
  ));
}

/** Renders "\n\n"-separated text as one <p> per paragraph — used for CMS
 *  body-copy fields on the service detail pages, where multiple hardcoded
 *  paragraphs were collapsed into a single editable textarea. */
export function renderParagraphs(text: string, className?: string) {
  return text
    .split("\n\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((para, i) => (
      <p key={i} className={className}>{para}</p>
    ));
}

/**
 * Renders a CMS body field that may contain either HTML (from the rich-text
 * editor) or legacy plain text (from the old textarea).
 *
 * - HTML content → rendered with dangerouslySetInnerHTML inside a <div>.
 *   The className is applied to the wrapper so CSS descendant selectors work.
 * - Plain text → split on double-newlines, each chunk becomes a <p>.
 *
 * This keeps backward compatibility: pages edited before the rich-text
 * upgrade continue to render correctly without any data migration.
 */
export function HtmlContent({
  html,
  className,
}: {
  html: string;
  className?: string;
}) {
  if (!html) return null;
  if (/<[a-zA-Z]/.test(html.trim())) {
    return (
      <div
        className={className}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return (
    <>
      {html
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((para, i) => (
          <p key={i} className={className}>
            {para}
          </p>
        ))}
    </>
  );
}
