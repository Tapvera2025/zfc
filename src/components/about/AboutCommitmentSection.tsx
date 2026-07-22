import Image from "next/image";

const DEFAULT_COMMITMENT_HEADING = "Our Commitment";

const DEFAULT_COMMITMENT_PARAGRAPHS = [
  "ZF Canada combines careful case preparation with practical immigration guidance. We review each application against current visa office expectations, client circumstances, and the latest Canadian immigration requirements.",
  "Our team monitors policy updates, process changes, and visa office trends so clients receive accurate, timely, and personalized advice. The goal is to prepare every file with clarity, consistency, and the strongest possible strategy.",
];

const DEFAULT_COMMITMENT_IMAGE = "/assets/about-commitment-canada-crowd.webp";

const DEFAULT_CARE_HEADING = "We Care";

const DEFAULT_CARE_PARAGRAPHS = [
  "Choosing the right immigration representative is an important step in your Canada journey. At ZF Canada, every client receives personal attention, honest advice, and confidential support throughout the process.",
  "We take time to understand your goals, background, and challenges before recommending a path forward. Whether the application is straightforward or complex, our team stays focused on clear communication and dependable service from start to finish.",
];

const DEFAULT_CARE_IMAGE = "/assets/about-care-team.webp";

interface AboutCommitmentSectionProps {
  commitmentHeading?: string;
  commitmentParagraphs?: string[];
  commitmentImage?: string;
  careHeading?: string;
  careParagraphs?: string[];
  careImage?: string;
}

export default function AboutCommitmentSection({
  commitmentHeading = DEFAULT_COMMITMENT_HEADING,
  commitmentParagraphs = DEFAULT_COMMITMENT_PARAGRAPHS,
  commitmentImage = DEFAULT_COMMITMENT_IMAGE,
  careHeading = DEFAULT_CARE_HEADING,
  careParagraphs = DEFAULT_CARE_PARAGRAPHS,
  careImage = DEFAULT_CARE_IMAGE,
}: AboutCommitmentSectionProps) {
  return (
    <section id="about-commitment" className="zfc-about-commitment" aria-label="Our commitment and client care">
      <div className="zfc-about-commitment__inner">
        <div className="zfc-about-commitment__media zfc-about-commitment__media--landscape">
          <Image
            src={commitmentImage}
            alt="Canadian flag held above a winter crowd"
            fill
            sizes="(max-width: 900px) calc(100vw - 40px), 36vw"
            className="zfc-about-commitment__image"
          />
        </div>

        <div className="zfc-about-commitment__copy zfc-about-commitment__copy--commitment">
          <h2 className="zfc-about-commitment__heading">{commitmentHeading}</h2>
          {commitmentParagraphs.map((paragraph) => (
            <p className="zfc-about-commitment__body" key={paragraph}>
              {paragraph}
            </p>
          ))}
        </div>

        <div className="zfc-about-commitment__copy zfc-about-commitment__copy--care">
          <h2 className="zfc-about-commitment__heading">{careHeading}</h2>
          {careParagraphs.map((paragraph) => (
            <p className="zfc-about-commitment__body" key={paragraph}>
              {paragraph}
            </p>
          ))}
        </div>

        <div className="zfc-about-commitment__media zfc-about-commitment__media--portrait">
          <Image
            src={careImage}
            alt="Immigration consulting team working with clients"
            fill
            sizes="(max-width: 900px) calc(100vw - 40px), 36vw"
            className="zfc-about-commitment__image"
          />
        </div>
      </div>
    </section>
  );
}
