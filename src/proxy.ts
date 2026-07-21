import { NextRequest, NextResponse } from "next/server";
import { getActiveRedirectMap, normalizeFromPath, recordHit, type ActiveRedirectEntry } from "@/lib/redirect-store";
import { verifySessionToken, COOKIE_NAME } from "@/lib/auth-edge";

/**
 * Single Next.js 16 "proxy" file (the renamed middleware convention).
 * Next.js only allows one middleware/proxy file per project, so this
 * combines two previously-separate concerns that used to live in
 * src/middleware.ts and src/proxy.ts respectively:
 *
 *  1. Admin route auth guard — protects /admin/* (except /admin/login)
 *     behind a signed session cookie.
 *  2. Old-URL redirects — the replacement for the WordPress "Redirection"
 *     plugin. Old WordPress URLs (e.g. /misrepresentation/) that Google
 *     still has indexed get 301'd to wherever that content now lives on
 *     this site (e.g. /services/refused-applications), instead of 404ing
 *     and losing whatever ranking/backlinks the old URL had built up.
 *
 * Having both files present at once is a hard error in Next.js 16 ("Both
 * middleware file ... and proxy file ... are detected") and made every
 * request fail/stall — that's what this merge fixes.
 *
 * Runs in the Node.js runtime (proxy files always do), which is what
 * makes it possible to query MongoDB directly here for the redirect
 * lookup. See redirect-store.ts for the CRUD side, and the admin UI at
 * /admin/redirects for managing rules. auth-edge.ts uses Web Crypto
 * (crypto.subtle), which is also available under the Node runtime.
 *
 * The redirect lookup runs on every non-admin request, so a fresh DB
 * query per request would add real latency sitewide. Instead, the
 * active-redirect list is cached in memory (this is a long-lived
 * self-hosted Node process under PM2, not an ephemeral edge function, so
 * a module-level cache is reliable here) and refreshed at most once every
 * REFRESH_MS, stale-while-revalidate style: the current cache always
 * serves immediately; a refresh kicks off in the background once it's
 * stale rather than blocking the request. Net effect: a newly
 * added/edited redirect takes up to ~REFRESH_MS to go live, and a MongoDB
 * hiccup degrades to "no redirects matched this request" rather than
 * breaking the site.
 */

const REFRESH_MS = 60_000;

let cache: Map<string, ActiveRedirectEntry> | null = null;
let cacheLoadedAt = 0;
let refreshing: Promise<void> | null = null;

async function loadCache(): Promise<Map<string, ActiveRedirectEntry>> {
  try {
    return await getActiveRedirectMap();
  } catch {
    // DB unreachable — fail open (no redirects applied) rather than 500
    // every page on the site.
    return cache ?? new Map();
  }
}

async function getCache(): Promise<Map<string, ActiveRedirectEntry>> {
  if (cache === null) {
    cache = await loadCache();
    cacheLoadedAt = Date.now();
    return cache;
  }

  if (Date.now() - cacheLoadedAt > REFRESH_MS && !refreshing) {
    refreshing = loadCache().then((fresh) => {
      cache = fresh;
      cacheLoadedAt = Date.now();
      refreshing = null;
    });
  }

  return cache;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  /* --- 1. Admin route auth guard ---------------------------------- */
  if (pathname === "/admin/login" || pathname.startsWith("/api/admin/auth")) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (!token || !(await verifySessionToken(token))) {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  /* --- 2. Old-URL redirects ---------------------------------------- */
  const path = normalizeFromPath(pathname);
  const map = await getCache();
  const rule = map.get(path);

  if (!rule) return NextResponse.next();

  // Fire-and-forget — don't hold up the redirect waiting for the counter
  // write to finish.
  recordHit(rule.id).catch(() => {});

  const isExternal = /^https?:\/\//i.test(rule.toPath);
  const destination = isExternal ? new URL(rule.toPath) : new URL(rule.toPath, request.url);

  // Preserve the incoming query string (UTM params, etc.) unless the
  // configured destination already specifies its own — an explicit query
  // on the destination is a deliberate admin choice and wins.
  if (request.nextUrl.search && !destination.search) {
    destination.search = request.nextUrl.search;
  }

  return NextResponse.redirect(destination, rule.type === "302" ? 302 : 301);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/|favicon.ico|assets/|sitemap.xml|robots.txt).*)"],
};
