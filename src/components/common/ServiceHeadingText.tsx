import MixedHeadingText from "@/components/common/MixedHeadingText";

type ServiceHeadingTextProps = {
  text: string;
  boldPhrases?: string[];
  boldLineIndexes?: number[];
};

const DEFAULT_BOLD_PHRASES = [
  "ZF Canada",
  "ZF Immigration",
  "Immigration Solutions",
  "Immigration Consultants",
  "Services Tailored to Your Needs",
  "Refused Applications",
  "Canadian Visa Applications Get Refused",
  "Application Refusal",
  "Refugee Claim",
  "Refugee Protection",
  "Process in Canada",
  "Permanent Residency",
  "Temporary Residence",
  "PR Card",
  "Canadian Citizenship",
  "Humanitarian",
  "Compassionate",
  "Inadmissibility",
  "Admissibility",
  "Misrepresentation",
  "Sponsorship",
  "IRB",
  "Hearings",
  "Appeals",
  "Canada",
];

export default function ServiceHeadingText({
  text,
  boldPhrases = DEFAULT_BOLD_PHRASES,
  boldLineIndexes,
}: ServiceHeadingTextProps) {
  const lineCount = text.split(/\n|\\n/).filter((line) => line.trim()).length;
  const resolvedBoldLineIndexes = boldLineIndexes ?? (lineCount > 1 ? [lineCount - 1] : []);

  return (
    <MixedHeadingText
      text={text}
      boldPhrases={boldPhrases}
      boldLineIndexes={resolvedBoldLineIndexes}
    />
  );
}
