import type { ReactNode } from "react";

type MixedHeadingTextProps = {
  text: string;
  boldPhrases?: string[];
  boldLineIndexes?: number[];
  emphasizeAfterLeadingArticle?: boolean;
};

const LEADING_ARTICLES = new Set(["a", "an", "the"]);

function isWordChar(char: string | undefined) {
  return Boolean(char && /[A-Za-z0-9]/.test(char));
}

function isWholePhraseMatch(text: string, index: number, length: number) {
  return !isWordChar(text[index - 1]) && !isWordChar(text[index + length]);
}

function renderWithBoldPhrases(text: string, phrases: string[]) {
  if (phrases.length === 0) return text;

  const nodes: ReactNode[] = [];
  const lowerText = text.toLowerCase();
  const normalizedPhrases = phrases
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((phrase) => ({ original: phrase, lower: phrase.toLowerCase() }));

  let cursor = 0;

  while (cursor < text.length) {
    let nextIndex = -1;
    let nextPhrase = "";

    for (const phrase of normalizedPhrases) {
      let index = lowerText.indexOf(phrase.lower, cursor);
      while (index !== -1 && !isWholePhraseMatch(text, index, phrase.original.length)) {
        index = lowerText.indexOf(phrase.lower, index + 1);
      }

      if (
        index !== -1 &&
        (nextIndex === -1 || index < nextIndex || (index === nextIndex && phrase.original.length > nextPhrase.length))
      ) {
        nextIndex = index;
        nextPhrase = text.slice(index, index + phrase.original.length);
      }
    }

    if (nextIndex === -1) {
      nodes.push(text.slice(cursor));
      break;
    }

    if (nextIndex > cursor) {
      nodes.push(text.slice(cursor, nextIndex));
    }

    nodes.push(
      <strong className="zfc-heading-bold" key={`${nextPhrase}-${nextIndex}`}>
        {nextPhrase}
      </strong>
    );
    cursor = nextIndex + nextPhrase.length;
  }

  return nodes;
}

function renderLine(
  line: string,
  index: number,
  boldPhrases: string[],
  emphasizeAfterLeadingArticle: boolean
) {
  if (index === 0 && emphasizeAfterLeadingArticle) {
    const match = line.match(/^(\S+)(\s+)(.+)$/);
    if (match && LEADING_ARTICLES.has(match[1].toLowerCase())) {
      return (
        <>
          {match[1]}
          {match[2]}
          <strong className="zfc-heading-bold">{match[3]}</strong>
        </>
      );
    }
  }

  return renderWithBoldPhrases(line, boldPhrases);
}

export default function MixedHeadingText({
  text,
  boldPhrases = [],
  boldLineIndexes = [],
  emphasizeAfterLeadingArticle = false,
}: MixedHeadingTextProps) {
  const lines = text.split(/\n|\\n/).map((line) => line.trim()).filter(Boolean);
  const boldLines = new Set(boldLineIndexes);

  return (
    <>
      {lines.map((line, index) => (
        <span
          className={`zfc-heading-line${boldLines.has(index) ? " zfc-heading-line--bold" : ""}`}
          key={`${line}-${index}`}
        >
          {renderLine(line, index, boldPhrases, emphasizeAfterLeadingArticle)}
        </span>
      ))}
    </>
  );
}
