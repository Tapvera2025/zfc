import Image from "next/image";
import MixedHeadingText from "@/components/common/MixedHeadingText";

interface AboutIntroSectionProps {
  heading?: string;
  body?: string;
  image?: string;
}

const DEFAULT_HEADING = "ZF Canada - Trusted Canada Visa Consultants Since 1992";
const DEFAULT_IMAGE = "/assets/about-company-consultation.webp";

const DEFAULT_BODY = [
  "ZF Canada is a trusted Canada Visa Consultant guiding individuals, families, and businesses through the Canadian immigration process. Since 1992, we have provided expert advice and personal assistance to clients around the world.",
  "The company is led by Sufian Ahmed (RCIC-IRB) alongside a team of professionals who provide reliable advice and tailored immigration strategies. Sufian is an active member of the College of Immigration and Citizenship Consultants (CICC), the main regulator for immigration consultants in Canada.",
  "With decades of experience, the ZF Canada team is known for honest guidance, careful preparation, and responsive service. We stay up to date on Canadian immigration laws to help clients move forward accurately and efficiently.",
  "Integrity, transparency, and client-first service are central to our work. For refused or complicated applications, our team can evaluate your situation, explain your options, and guide you toward the best path for reaching your immigration goals in Canada.",
].join("\n\n");

export default function AboutIntroSection({
  heading = DEFAULT_HEADING,
  body = DEFAULT_BODY,
  image = DEFAULT_IMAGE,
}: AboutIntroSectionProps) {
  const headingContent =
    heading === DEFAULT_HEADING ? (
      <MixedHeadingText
        text={"ZF Canada - Trusted Canada Visa\nConsultants Since 1992"}
        boldPhrases={["Trusted Canada Visa"]}
      />
    ) : (
      <MixedHeadingText text={heading} boldPhrases={["ZF Canada", "Canada Visa Consultants"]} />
    );

  const isHtml = /<[a-zA-Z]/.test(body.trim());
  const paragraphs = isHtml ? [] : body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section className="zfc-about-intro" aria-labelledby="about-intro-heading">
      <div className="zfc-about-intro__inner">
        <div className="zfc-about-intro__header">
          <div className="zfc-about-intro__badge">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
            WHO WE ARE
          </div>

          <h2 className="zfc-about-intro__heading zfc-heading-balanced" id="about-intro-heading">
            {headingContent}
          </h2>
        </div>

        <div className="zfc-about-intro__layout">
          <div className="zfc-about-intro__lead-col">
            <div className="zfc-about-intro__media">
              <Image
                src={image}
                alt="Canadian visa consultation with a ZF Canada advisor"
                fill
                sizes="(max-width: 900px) calc(100vw - 48px), 38vw"
                className="zfc-about-intro__photo"
                priority
              />
            </div>
          </div>

          <div className="zfc-about-intro__content-col">
            {isHtml ? (
              <div className="zfc-about-intro__body" dangerouslySetInnerHTML={{ __html: body }} />
            ) : (
              paragraphs.map((paragraph) => (
                <p className="zfc-about-intro__body" key={paragraph}>
                  {paragraph}
                </p>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
