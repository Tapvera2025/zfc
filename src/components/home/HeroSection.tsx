import Link from "next/link";
import MixedHeadingText from "@/components/common/MixedHeadingText";

function HeroCtaArrow() {
  return (
    <span className="zfc-hero__cta-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M7 17 17 7" />
        <path d="M10 7h7v7" />
      </svg>
    </span>
  );
}

interface HeroSectionProps {
  title?: string;
  subtitle?: string;
  description?: string;
  ctaText?: string;
  ctaHref?: string;
  videoUrl?: string;
}

export default function HeroSection({
  title = "Welcome to\nZF Canada",
  subtitle = "Immigration Consultants Canada",
  description = "Book a consultation with trusted immigration consultants in Canada to explore your visa, PR, and permit options.",
  ctaText = "Explore More",
  ctaHref = "/about",
  videoUrl = "/assets/home-hero-banner-video.webm",
}: HeroSectionProps) {
  const titleLines = title.split(/\n|\\n/).map((line) => line.trim()).filter(Boolean);
  const startsWithArticle = /^(a|an|the)\s/i.test(titleLines[0] ?? "");
  const boldLineIndexes = startsWithArticle ? [] : [1];

  return (
    <section
      id="hero"
      className="zfc-hero"
      aria-label="Hero section – Welcome to ZF Canada"
    >
      {/* Background video */}
      <div className="zfc-hero__bg">
        <video
          className="zfc-hero__video"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        >
          <source src={videoUrl} type="video/webm" />
        </video>
      </div>

      {/* Content */}
      <div className="zfc-hero__content">
        <div className="zfc-hero__text">
          <h1 className="zfc-hero__heading zfc-heading-balanced">
            <MixedHeadingText
              text={title}
              boldPhrases={["ZF Canada"]}
              boldLineIndexes={boldLineIndexes}
              emphasizeAfterLeadingArticle
            />
          </h1>
          <p className="zfc-hero__subheading">{subtitle}</p>
          {description && (
            <p className="zfc-hero__body">{description}</p>
          )}
          <div className="zfc-hero__cta-group">
            <Link href={ctaHref} className="zfc-btn zfc-btn--red" id="hero-explore-btn">
              <span>{ctaText}</span>
              <HeroCtaArrow />
            </Link>
            <Link href="/book-consultation" className="zfc-btn zfc-btn--red" id="hero-consultation-btn">
              <span>Book a Consultation</span>
              <HeroCtaArrow />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
