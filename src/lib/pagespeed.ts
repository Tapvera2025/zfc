/**
 * Server-only. Calls the Google PageSpeed Insights API to fetch real Core
 * Web Vitals (lab data) for a live, published URL.
 *
 * Never import this from a client component — it reads a server-side env
 * var (GOOGLE_PAGESPEED_API_KEY) that must not reach the browser bundle.
 * Called on demand from POST /api/blog/[id]/pagespeed, not on every save —
 * a PageSpeed run takes several seconds and is rate-limited.
 */

import type { CoreWebVitalsData } from "@/types/admin";

export async function fetchPageSpeed(url: string): Promise<CoreWebVitalsData> {
  const key = process.env.GOOGLE_PAGESPEED_API_KEY;
  if (!key) throw new Error("GOOGLE_PAGESPEED_API_KEY is not configured.");

  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.searchParams.set("url", url);
  endpoint.searchParams.set("key", key);
  endpoint.searchParams.set("strategy", "mobile");
  endpoint.searchParams.append("category", "PERFORMANCE");

  const res = await fetch(endpoint.toString());
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`PageSpeed API error ${res.status}: ${body.slice(0, 300)}`);
  }

  const json = await res.json();
  const audits = json?.lighthouseResult?.audits ?? {};
  const lcp = audits["largest-contentful-paint"]?.numericValue;
  const cls = audits["cumulative-layout-shift"]?.numericValue;
  // Lab runs rarely report INP directly; Total Blocking Time is the closest
  // available interactivity proxy when INP itself isn't present.
  const inp = audits["interaction-to-next-paint"]?.numericValue ?? audits["total-blocking-time"]?.numericValue;
  const perfScore = json?.lighthouseResult?.categories?.performance?.score;

  return {
    lcp: typeof lcp === "number" ? Math.round((lcp / 1000) * 100) / 100 : null,
    cls: typeof cls === "number" ? Math.round(cls * 1000) / 1000 : null,
    inp: typeof inp === "number" ? Math.round(inp) : null,
    performanceScore: typeof perfScore === "number" ? Math.round(perfScore * 100) : null,
    checkedAt: new Date().toISOString(),
  };
}
