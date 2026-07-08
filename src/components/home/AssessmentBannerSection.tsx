import Image from "next/image";
import Link from "next/link";
import MixedHeadingText from "@/components/common/MixedHeadingText";

type WhyCard = {
  title: string;
  body: string;
};

const ADVICE_BODY =
  "Experienced and knowledgeable Immigration Consultant in Canada with more than a decade of professional expertise.";

const LEGACY_ADVICE_BODY =
  "Experienced and knowledgeable Immigration Consultant in Canada with more than a decade of combined expertise.";

const PROVEN_SUCCESS_BODY =
  "We’ve helped 18k+ clients from 50+ countries with our trusted Canada Visa Consultant services.";

const LEGACY_PROVEN_SUCCESS_BODY =
  "We've helped hundreds of clients from 35+ countries with our trusted Canada Visa Consultant Canada services.";

const NO_HASSLE_BODY =
  "We leverage technology for a simple and hassle-free experience for our clients.\nWe Speak for You.\nWe Make the Law Work for You";

const LEGACY_NO_HASSLE_BODY =
  "We leverage technology for a simple and hassle-free experience.";

const WHY_CARDS: WhyCard[] = [
  {
    title: "CICC Licensed",
    body: "We are a Licensed Immigration Consultant Canada, authorized by the College of Immigration and Citizenship Consultants (CICC - formerly ICCRC), allowing us to represent clients before Immigration, Refugees and Citizenship Canada (IRCC).",
  },
  {
    title: "Advice You Can Trust",
    body: ADVICE_BODY,
  },
  {
    title: "Proven Success",
    body: PROVEN_SUCCESS_BODY,
  },
  {
    title: "No Hassle Service",
    body: NO_HASSLE_BODY,
  },
  {
    title: "Speak Different Languages",
    body: "We speak different languages like English, Urdu, Hindi, Punjabi, BENGALI.",
  },
];

interface AssessmentBannerProps {
  heading?: string;
  cards?: WhyCard[];
}

const DEFAULT_HEADING = "Why Choose ZF Canada for All Immigration Services?";
const LEGACY_HEADINGS = new Set([
  "Why choose ZF Canada Immigration for a Visa Application",
  "Why Choose ZF Canada for All Immigration Services",
]);

function PaperPlaneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M21.7 2.3 2.6 10.7c-.7.3-.7 1.3.1 1.5l7 2.1 2.1 7c.2.8 1.2.8 1.5.1l8.4-19.1Z" fill="currentColor" />
    </svg>
  );
}

function HeadingLines({ heading }: { heading: string }) {
  if (heading === DEFAULT_HEADING) {
    return (
      <MixedHeadingText
        text={"Why Choose ZF Canada\nfor All Immigration Services?"}
        boldPhrases={["ZF Canada"]}
      />
    );
  }

  return <MixedHeadingText text={heading} boldPhrases={["ZF Canada"]} />;
}

function resolveHeading(heading: string | undefined) {
  return heading && !LEGACY_HEADINGS.has(heading) ? heading : DEFAULT_HEADING;
}

function resolveCards(cards: WhyCard[] | undefined) {
  const source = cards?.length ? cards.slice(0, 5) : WHY_CARDS;

  return source.map((card) => {
    if (card.body === LEGACY_ADVICE_BODY) {
      return { ...card, body: ADVICE_BODY };
    }

    if (card.body === LEGACY_PROVEN_SUCCESS_BODY) {
      return { ...card, body: PROVEN_SUCCESS_BODY };
    }

    if (card.body === LEGACY_NO_HASSLE_BODY) {
      return { ...card, body: NO_HASSLE_BODY };
    }

    return card;
  });
}

export default function AssessmentBannerSection({ heading, cards }: AssessmentBannerProps) {
  const resolvedHeading = resolveHeading(heading);
  const resolvedCards = resolveCards(cards);

  return (
    <section id="why-choose-zf" className="zfc-assess" aria-label="Why choose ZF Canada Immigration">
      <div className="zfc-assess__inner">
        <div className="zfc-assess__header">
          <div className="zfc-assess__badge">
            <PaperPlaneIcon />
            WHO WE ARE ?
          </div>

          <h2 className="zfc-assess__heading zfc-heading-balanced">
            <HeadingLines heading={resolvedHeading} />
          </h2>
        </div>

        <div className="zfc-assess__timeline">
          <Image
            src="/assets/why-choose-vector.png"
            alt=""
            fill
            sizes="100vw"
            className="zfc-assess__vector"
            priority={false}
          />

          {resolvedCards.map((card, index) => (
            <article
              className={`zfc-assess__item zfc-assess__item--${index + 1}`}
              key={card.title}
            >
              <h3 className="zfc-assess__item-title">{card.title}</h3>
              <p className="zfc-assess__item-body">{card.body}</p>
            </article>
          ))}
        </div>

        <Link href="/free-assessment" className="zfc-assess__cta">
          <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden="true">
            <path d="M14.9 8.5 3.1 15.2V1.8l11.8 6.7Z" fill="currentColor" />
          </svg>
          SPEAK WITH OUR EXPERTS
        </Link>
      </div>
    </section>
  );
}
