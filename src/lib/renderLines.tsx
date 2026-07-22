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
