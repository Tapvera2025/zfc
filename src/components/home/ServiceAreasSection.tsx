import Link from "next/link";
import type { Location } from "@/types/admin";

interface ServiceAreasSectionProps {
  locations: Pick<Location, "id" | "city" | "slug">[];
}

function PinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

// Homepage-only. Pulls the live, admin-published location pages (see
// src/lib/location-store.ts) so this list always matches what's actually
// reachable — no separate hardcoded copy to fall out of sync. This is now
// the primary discovery surface for location pages (the old /locations
// index and the footer link were both retired in favor of this section).
export default function ServiceAreasSection({ locations }: ServiceAreasSectionProps) {
  if (!locations.length) return null;

  return (
    <section className="zfc-service-areas" aria-label="Cities we serve across Ontario">
      <div className="zfc-service-areas__inner">
        <div className="zfc-service-areas__badge-row">
          <span className="zfc-service-areas__badge">
            <PinIcon />
            SERVICE AREAS
          </span>
        </div>

        <h2 className="zfc-service-areas__heading">Cities We Serve Across Ontario</h2>

        <p className="zfc-service-areas__intro">
          ZF Canada supports clients in the following communities — select a city to learn
          more, or contact us if yours isn&apos;t listed yet.
        </p>

        <ul className="zfc-service-areas__list">
          {locations.map((loc, i) => (
            <li key={loc.id} className="zfc-service-areas__item">
              <Link href={`/${loc.slug}`} className="zfc-service-areas__link">
                <PinIcon />
                {loc.city}
              </Link>
              {i < locations.length - 1 && (
                <span className="zfc-service-areas__sep" aria-hidden="true">|</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
