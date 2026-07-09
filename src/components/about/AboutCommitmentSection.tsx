import Image from "next/image";

const commitmentParagraphs = [
  "ZF Canada combines careful case preparation with practical immigration guidance. We review each application against current visa office expectations, client circumstances, and the latest Canadian immigration requirements.",
  "Our team monitors policy updates, process changes, and visa office trends so clients receive accurate, timely, and personalized advice. The goal is to prepare every file with clarity, consistency, and the strongest possible strategy.",
];

const careParagraphs = [
  "Choosing the right immigration representative is an important step in your Canada journey. At ZF Canada, every client receives personal attention, honest advice, and confidential support throughout the process.",
  "We take time to understand your goals, background, and challenges before recommending a path forward. Whether the application is straightforward or complex, our team stays focused on clear communication and dependable service from start to finish.",
];

export default function AboutCommitmentSection() {
  return (
    <section id="about-commitment" className="zfc-about-commitment" aria-label="Our commitment and client care">
      <div className="zfc-about-commitment__inner">
        <div className="zfc-about-commitment__media zfc-about-commitment__media--landscape">
          <Image
            src="/assets/about-commitment-canada-crowd.webp"
            alt="Canadian flag held above a winter crowd"
            fill
            sizes="(max-width: 900px) calc(100vw - 40px), 36vw"
            className="zfc-about-commitment__image"
          />
        </div>

        <div className="zfc-about-commitment__copy zfc-about-commitment__copy--commitment">
          <h2 className="zfc-about-commitment__heading">Our Commitment</h2>
          {commitmentParagraphs.map((paragraph) => (
            <p className="zfc-about-commitment__body" key={paragraph}>
              {paragraph}
            </p>
          ))}
        </div>

        <div className="zfc-about-commitment__copy zfc-about-commitment__copy--care">
          <h2 className="zfc-about-commitment__heading">We Care</h2>
          {careParagraphs.map((paragraph) => (
            <p className="zfc-about-commitment__body" key={paragraph}>
              {paragraph}
            </p>
          ))}
        </div>

        <div className="zfc-about-commitment__media zfc-about-commitment__media--portrait">
          <Image
            src="/assets/about-care-team.webp"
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
