import Image from "next/image";
import Link from "next/link";
import MixedHeadingText from "@/components/common/MixedHeadingText";

type ServiceCard = { title: string; description: string; href: string; image?: string };

const SERVICES_HEADING =
  "ZF Canada Immigration Consultants Offer Services Tailored to Your Needs";

interface ServicesSectionProps {
  heading?: string;
  intro?: string;
  cards?: ServiceCard[];
}

const DEFAULT_CARDS: ServiceCard[] = [
  { title: "Refused Applications",         description: "We assist in reapplying and appealing refused immigration applications.", href: "/services/refused-applications",        image: "/assets/svc-refused-applications-home.webp" },
  { title: "Humanitarian & Compassionate",  description: "Helping individuals gain PR based on exceptional circumstances.", href: "/services/humanitarian-compassionate", image: "/assets/svc-humanitarian-compassionate.webp" },
  { title: "Inadmissibility",               description: "Overcoming criminal, medical, or misrepresentation inadmissibility issues.", href: "/services/inadmissibility",             image: "/assets/svc-inadmissibility-home.webp" },
  { title: "Misrepresentation",             description: "Providing false or misleading information can lead to refusals or a five-year ban.", href: "/services/misrepresentation",           image: "/assets/svc-misrepresentation-home.webp" },
  { title: "Sponsorship",                   description: "Assisting in family reunification through sponsorship programs", href: "/services/sponsorship",                 image: "/assets/svc-sponsorship-documents-home.webp" },
  { title: "Refugee Claim Application",     description: "Helping asylum seekers file refugee claims in Canada.", href: "/services/refugee-claim",               image: "/assets/svc-refugee-claim-home.webp" },
  { title: "IRB – Hearing & Appeals",       description: "Legal representation for immigration and refugee appeals.", href: "/services/irb-hearings",               image: "/assets/svc-irb-hearings.svg" },
  { title: "Temporary Residence",           description: "Assistance with visas, work permits, and temporary stays.", href: "/services/temporary-residence",         image: "/assets/svc-temporary-residence-home.webp" },
  { title: "PR Card / Citizenship",         description: "Helping with PR card renewals and citizenship applications.", href: "/services/pr-card-citizenship",         image: "/assets/svc-pr-card-citizenship.svg" },
  { title: "Permanent Residency",           description: "Guiding applicants through Express Entry and PNP programs.", href: "/services/permanent-residency",         image: "/assets/svc-permanent-residency-home.webp" },
];

const CARD_DESCRIPTIONS_BY_TITLE: Record<string, string> = {
  "Refused Applications": "We assist in reapplying and appealing refused immigration applications.",
  "Humanitarian & Compassionate": "Helping individuals gain PR based on exceptional circumstances.",
  Inadmissibility: "Overcoming criminal, medical, or misrepresentation inadmissibility issues.",
  Misrepresentation: "Providing false or misleading information can lead to refusals or a five-year ban.",
  Sponsorship: "Assisting in family reunification through sponsorship programs",
  "Refugee Claim Application": "Helping asylum seekers file refugee claims in Canada.",
  "IRB – Hearing & Appeals": "Legal representation for immigration and refugee appeals.",
  "Temporary Residence": "Assistance with visas, work permits, and temporary stays.",
  "PR Card / Citizenship": "Helping with PR card renewals and citizenship applications.",
  "Permanent Residency": "Guiding applicants through Express Entry and PNP programs.",
};

// Keys here are historical filename strings that may still be sitting in
// already-saved DB content (page_content, etc.) from before assets were
// renamed/converted — they must stay exactly as that old data has them
// (verified against the live DB), even though a same-named .webp file may
// coincidentally exist today. Only the values (what actually gets
// rendered) point at current files.
const LEGACY_IMAGE_MAP: Record<string, string> = {
  "/assets/svc-refused-applications.svg": "/assets/svc-refused-applications-home.webp",
  "/assets/svc-refused-applications-home.png": "/assets/svc-refused-applications-home.webp",
  "/assets/svc-humanitarian-compassionate.svg": "/assets/svc-humanitarian-compassionate.webp",
  "/assets/svc-humanitarian-compassionate.png": "/assets/svc-humanitarian-compassionate.webp",
  "/assets/svc-inadmissibility.svg": "/assets/svc-inadmissibility-home.webp",
  "/assets/svc-inadmissibility-home.png": "/assets/svc-inadmissibility-home.webp",
  "/assets/svc-misrepresentation.svg": "/assets/svc-misrepresentation-home.webp",
  "/assets/svc-misrepresentation-home.png": "/assets/svc-misrepresentation-home.webp",
  "/assets/svc-sponsorship.svg": "/assets/svc-sponsorship-documents-home.webp",
  "/assets/svc-sponsorship-home.png": "/assets/svc-sponsorship-documents-home.webp",
  "/assets/svc-sponsorship-documents-home.png": "/assets/svc-sponsorship-documents-home.webp",
  "/assets/svc-6.png": "/assets/svc-refugee-claim-home.webp",
  "/assets/svc-refugee-claim-home.png": "/assets/svc-refugee-claim-home.webp",
  "/assets/svc-temporary-residence.svg": "/assets/svc-temporary-residence-home.webp",
  "/assets/svc-temporary-residence-home.png": "/assets/svc-temporary-residence-home.webp",
  "/assets/svc-permanent-residency.svg": "/assets/svc-permanent-residency-home.webp",
  "/assets/svc-permanent-residency.png": "/assets/svc-permanent-residency-home.webp",
  "/assets/svc-permanent-residency-home.png": "/assets/svc-permanent-residency-home.webp",
};

function resolveServiceImage(image?: string) {
  if (!image) return "/assets/svc-refused-applications.svg";
  return LEGACY_IMAGE_MAP[image] ?? image;
}

function resolveServiceDescription(svc: ServiceCard) {
  return CARD_DESCRIPTIONS_BY_TITLE[svc.title] ?? svc.description;
}

function renderServicesHeading(heading: string) {
  if (heading !== SERVICES_HEADING) return heading;

  return (
    <MixedHeadingText
      text={"ZF Canada Immigration Consultants Offer Services Tailored to Your Needs"}
      boldPhrases={["Immigration Consultants"]}
    />
  );
}

export default function ServicesSection({
  heading = SERVICES_HEADING,
  intro,
  cards,
}: ServicesSectionProps) {
  const items = cards !== undefined && cards.length > 0 ? cards : DEFAULT_CARDS;

  return (
    <section className="zfc-svc-list" aria-label="Our immigration services">
      <div className="zfc-svc-list__header">
        <div className="zfc-svc-list__badge">
          <svg
            width="13" height="13" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
          OUR SERVICES
        </div>
        <h2 className="zfc-svc-list__heading zfc-heading-balanced">{renderServicesHeading(heading)}</h2>
        {intro && (
          /<[a-zA-Z]/.test(intro.trim()) ? (
            <div className="zfc-svc-list__intro" dangerouslySetInnerHTML={{ __html: intro }} />
          ) : (
            <p className="zfc-svc-list__intro">{intro}</p>
          )
        )}
      </div>

      <div className="zfc-svc-list__grid">
        {items.map((svc, i) => (
          <article key={i} className="zfc-svc-card">
            <div className="zfc-svc-card__img-wrap">
              <Image
                src={resolveServiceImage(svc.image)}
                alt={svc.title}
                fill
                sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 25vw"
                className="zfc-svc-card__img"
              />
            </div>
            <div className="zfc-svc-card__body">
              <h3 className="zfc-svc-card__title">{svc.title}</h3>
              <p className="zfc-svc-card__desc">{resolveServiceDescription(svc)}</p>
              <Link href={svc.href} className="zfc-svc-card__cta">
                Explore More
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17L17 7M17 7H7M17 7v10"/>
                </svg>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
