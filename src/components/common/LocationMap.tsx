/**
 * Keyless Google Maps embed, parameterized by a free-text query (e.g. a city
 * name or full address) instead of a fixed, pre-generated embed blob. Used on
 * every /[city] location page so each one shows a map relevant to that city
 * rather than the same hardcoded office embed everywhere.
 */
interface LocationMapProps {
  query: string;
  title?: string;
}

export default function LocationMap({ query, title }: LocationMapProps) {
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;

  return (
    <iframe
      src={src}
      title={title ?? `Map of ${query}`}
      loading="lazy"
      allowFullScreen
      referrerPolicy="no-referrer-when-downgrade"
      // Always fill the parent box — without this the iframe falls back to
      // the browser's tiny default size (~300x150) unless the call site
      // happens to add its own CSS to stretch it, which is easy to forget
      // (see the admin preview, which didn't have that CSS).
      style={{ width: "100%", height: "100%", border: 0, display: "block" }}
    />
  );
}
