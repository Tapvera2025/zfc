import Image from "next/image";

const STAT_ICONS = [
  "/assets/stat-icon-1.svg",
  "/assets/stat-icon-visa.svg",
  "/assets/stat-icon-3.svg",
  "/assets/stat-icon-2.svg",
];

const REQUESTED_STAT_VALUES: Record<string, string> = {
  "Years of Experience": "25+",
  "Successful Cases": "18K+",
  "Countries Served": "50+",
};

const DEFAULT_STATS = [
  { value: "25+", label: "Years of Experience" },
  { value: "18K+", label: "Successful Cases" },
  { value: "50+", label: "Countries Served" },
];

interface StatsSectionProps {
  stats?: { label: string; value: string }[];
}

export default function StatsSection({ stats }: StatsSectionProps) {
  const source = (stats && stats.length > 0) ? stats : DEFAULT_STATS;
  const items = source.map((stat) => ({
    ...stat,
    value: REQUESTED_STAT_VALUES[stat.label] ?? stat.value,
  }));

  return (
    <section className="zfc-stats" aria-label="Our achievements">
      {/* Background image */}
      <div className="zfc-stats__bg" aria-hidden="true">
        <Image
          src="/assets/stats-bg.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      {/* Canada flag — top left (uses right image) */}
      <div className="zfc-stats__flag zfc-stats__flag--left" aria-hidden="true">
        <Image
          src="/assets/canada-flag-right.webp"
          alt=""
          width={180}
          height={119}
          className="object-contain"
          style={{ width: "100%", height: "auto" }}
        />
      </div>

      {/* Canada flag — top right (uses left image) */}
      <div className="zfc-stats__flag zfc-stats__flag--right" aria-hidden="true">
        <Image
          src="/assets/canada-flag-left.webp"
          alt=""
          width={180}
          height={119}
          className="object-contain"
          style={{ width: "100%", height: "auto" }}
        />
      </div>

      {/* Stat items */}
      <div className="zfc-stats__inner">
        {items.map((stat, idx) => (
          <div key={idx} className="zfc-stats__item">
            {idx > 0 && <div className="zfc-stats__divider" aria-hidden="true" />}
            <div className="zfc-stats__content">
              <div className="zfc-stats__icon" aria-hidden="true">
                <Image
                  src={STAT_ICONS[idx % STAT_ICONS.length]}
                  alt=""
                  width={52}
                  height={52}
                  className="object-contain"
                  style={{ width: "clamp(38px, 3vw, 52px)", height: "auto" }}
                />
              </div>
              <div className="zfc-stats__text">
                <span className="zfc-stats__number">{stat.value}</span>
                <span className="zfc-stats__label">{stat.label}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
