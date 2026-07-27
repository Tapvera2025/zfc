import Image from "next/image";
import Link from "next/link";
import MixedHeadingText from "@/components/common/MixedHeadingText";
import { HOME_ABOUT_BODY, HOME_ABOUT_HEADING } from "@/lib/home-about-content";

interface AboutSectionProps {
  heading?: string;
  body?: string;
}

export default function AboutSection({
  heading = HOME_ABOUT_HEADING,
  body = HOME_ABOUT_BODY,
}: AboutSectionProps) {
  const isHtml = /<[a-zA-Z]/.test(body.trim());

  type Block = { type: "p"; text: string } | { type: "ul"; items: string[] };
  let blocks: Block[] = [];
  if (!isHtml) {
    const lines = body.split("\n").filter((l) => l.trim() !== "");
    for (const line of lines) {
      if (line.startsWith("• ")) {
        const last = blocks[blocks.length - 1];
        if (last?.type === "ul") {
          last.items.push(line.slice(2));
        } else {
          blocks.push({ type: "ul", items: [line.slice(2)] });
        }
      } else {
        blocks.push({ type: "p", text: line });
      }
    }
  }

  return (
    <section className="zfc-about" aria-label="Top rated immigration consultants Canada">
      <div className="zfc-about__inner">
        {/* ── Left: media ── */}
        <div className="zfc-about__photo-wrap">
          <Image
            src="/assets/home-about-passport-skyline.webp"
            alt="Canadian immigration travel documents with Toronto skyline at sunset"
            fill
            sizes="(max-width: 1024px) min(100vw - 40px, 500px), 30vw"
            className="zfc-about__image"
          />
        </div>

        {/* ── Right: content ── */}
        <div className="zfc-about__content">
          <h2 className="zfc-about__heading zfc-heading-balanced">
            <MixedHeadingText
              text={heading}
              boldPhrases={["Immigration Consultants Canada", "Trusted Visa & PR Services"]}
            />
          </h2>

          <div
            className="zfc-about__body"
            {...(isHtml ? { dangerouslySetInnerHTML: { __html: body } } : {})}
          >
            {!isHtml && blocks.map((block, i) =>
              block.type === "ul" ? (
                <ul key={i}>
                  {block.items.map((item, j) => <li key={j}>{item}</li>)}
                </ul>
              ) : (
                <p key={i}>{block.text}</p>
              )
            )}
          </div>

          <Link href="/free-assessment" className="zfc-about__cta">
            <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor" aria-hidden="true">
              <path d="M0 0L14 8L0 16V0Z" />
            </svg>
            START YOUR IMMIGRATION JOURNEY
          </Link>
        </div>
      </div>
    </section>
  );
}
