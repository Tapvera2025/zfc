const DEFAULT_EMBED_URL =
  "https://www.google.com/maps?q=214-808+Britannia+Rd+W,+Mississauga,+Ontario+L5V+0A7,+Canada&output=embed";

interface MapSectionProps {
  embedUrl?: string;
}

export default function MapSection({ embedUrl }: MapSectionProps) {
  const src = embedUrl ?? DEFAULT_EMBED_URL;

  return (
    <section id="office-map" className="zfc-map" aria-label="Our office location">
      <iframe
        className="zfc-map__iframe"
        src={src}
        title="ZF Canada Immigration office location — 214-808 Britannia Rd W, Mississauga, Ontario L5V 0A7, Canada"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </section>
  );
}
