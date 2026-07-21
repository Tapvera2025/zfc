"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import LocationMap from "@/components/common/LocationMap";

export interface LocationSummary {
  id: string;
  slug: string;
  city: string;
  regionLabel: string;
  excerpt: string;
  mapQuery: string;
}

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17L17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export default function LocationsExplorer({ locations }: { locations: LocationSummary[] }) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(locations[0]?.id ?? "");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return locations;
    return locations.filter(
      (loc) => loc.city.toLowerCase().includes(q) || loc.regionLabel.toLowerCase().includes(q)
    );
  }, [locations, search]);

  const selected = filtered.find((loc) => loc.id === selectedId) ?? filtered[0] ?? null;
  const selectedPosition = selected
    ? locations.findIndex((loc) => loc.id === selected.id) + 1
    : 0;

  if (!locations.length) {
    return (
      <section className="zfc-locations" aria-label="Locations we serve">
        <div className="zfc-locations__inner">
          <div className="zfc-locations__empty-card">
            <span className="zfc-locations__empty-icon" aria-hidden="true"><PinIcon /></span>
            <h2 className="zfc-locations__empty-title">More locations are on the way.</h2>
            <p className="zfc-locations__empty">
              In the meantime, reach out and we&apos;ll help wherever you are.
            </p>
            <Link href="/book-consultation" className="zfc-locations__btn zfc-locations__btn--filled">
              Book a Consultation <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="zfc-locations" aria-label="Locations we serve">
      <div className="zfc-locations__inner">
        <div className="zfc-locations__header">
          <div className="zfc-locations__header-copy">
            <span className="zfc-locations__eyebrow">Locations</span>
            <h2 className="zfc-locations__title">Find a city we serve</h2>
          </div>
        </div>

        <div className="zfc-locations__layout">
          <div className="zfc-locations__panel zfc-locations__list-panel">
            <div className="zfc-locations__panel-header">
              <div>
                <span className="zfc-locations__panel-kicker">Browse cities</span>
                <p className="zfc-locations__panel-title">Service areas</p>
              </div>
              <span className="zfc-locations__result-count">{filtered.length} of {locations.length}</span>
            </div>

            <div className="zfc-locations__search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Search your city…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="zfc-locations__search-input"
                aria-label="Search locations"
              />
              {search && (
                <button
                  type="button"
                  className="zfc-locations__search-clear"
                  onClick={() => setSearch("")}
                  aria-label="Clear location search"
                >
                  Clear
                </button>
              )}
            </div>

            <ul className="zfc-locations__list">
              {filtered.map((loc) => (
                <li key={loc.id}>
                  <button
                    type="button"
                    className={`zfc-locations__item${selected?.id === loc.id ? " zfc-locations__item--selected" : ""}`}
                    onClick={() => setSelectedId(loc.id)}
                    aria-current={selected?.id === loc.id}
                  >
                    <span className="zfc-locations__item-icon" aria-hidden="true"><PinIcon /></span>
                    <span className="zfc-locations__item-text">
                      <span className="zfc-locations__item-city">{loc.city}</span>
                      <span className="zfc-locations__item-region">{loc.regionLabel}</span>
                    </span>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="zfc-locations__item-chevron">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="zfc-locations__no-match">
                  <strong>No cities match &ldquo;{search}&rdquo;.</strong>
                  <span>Try a nearby community or book a consultation and we&apos;ll route you to the right support.</span>
                </li>
              )}
            </ul>
          </div>

          <div className="zfc-locations__panel zfc-locations__detail-panel">
            {selected ? (
              <>
                <div className="zfc-locations__detail-kicker">
                  <span>Selected city</span>
                  <span>{selectedPosition} / {locations.length}</span>
                </div>

                <div className="zfc-locations__detail-grid">
                  <div className="zfc-locations__detail-copy">
                    <div className="zfc-locations__detail-header">
                      <span className="zfc-locations__detail-icon" aria-hidden="true"><PinIcon /></span>
                      <div>
                        <h2 className="zfc-locations__detail-city">{selected.city}</h2>
                        <span className="zfc-locations__detail-region">{selected.regionLabel}</span>
                      </div>
                    </div>

                    <p className="zfc-locations__detail-excerpt">{selected.excerpt}</p>

                    <div className="zfc-locations__detail-ctas">
                      <Link href={`/${selected.slug}`} className="zfc-locations__btn zfc-locations__btn--outline">
                        City Details <ArrowIcon />
                      </Link>
                      <Link href="/book-consultation" className="zfc-locations__btn zfc-locations__btn--filled">
                        Book Consultation <ArrowIcon />
                      </Link>
                    </div>
                  </div>

                  <div className="zfc-locations__map-frame">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.mapQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="zfc-locations__map-link"
                    >
                      Open in Google Maps
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>
                    <LocationMap query={selected.mapQuery} title={`Map of ${selected.city}, ${selected.regionLabel}`} />
                  </div>
                </div>
              </>
            ) : (
              <p className="zfc-locations__empty">Select a city to see details.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
