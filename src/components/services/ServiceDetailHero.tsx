import Image from "next/image";
import Link from "next/link";
import MixedHeadingText from "@/components/common/MixedHeadingText";

interface ServiceDetailHeroProps {
  title: string;
  image: string;
  breadcrumb: string;
  parent?: { label: string; href: string };
}

export default function ServiceDetailHero({ title, image, breadcrumb, parent }: ServiceDetailHeroProps) {
  return (
    <section className="zfc-about-hero" aria-label={`${title} hero`}>
      {/* Background image */}
      <div className="zfc-about-hero__bg" aria-hidden="true">
        <Image
          src={image}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
          priority
        />
      </div>

      {/* Content */}
      <div className="zfc-about-hero__content">
        <h1 className="zfc-about-hero__title zfc-heading-balanced">
          <MixedHeadingText
            text={title}
            boldPhrases={[
              "Applications",
              "Compassionate",
              "Inadmissibility",
              "Misrepresentation",
              "Sponsorship",
              "Residence",
              "Residency",
              "Citizenship",
              "Claim",
              "Appeals",
              "Us",
            ]}
          />
        </h1>
        <nav className="zfc-about-hero__breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="zfc-about-hero__breadcrumb-link">Home</Link>
          {parent && (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
              <Link href={parent.href} className="zfc-about-hero__breadcrumb-link">{parent.label}</Link>
            </>
          )}
          <svg
            width="14" height="14" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6"/>
          </svg>
          <span className="zfc-about-hero__breadcrumb-current">{breadcrumb}</span>
        </nav>
      </div>
    </section>
  );
}
