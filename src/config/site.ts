export const siteConfig = {
  name: "ZFC",
  description: "A modern Next.js foundation for the ZFC project.",
  // Used for canonical/OG URLs, JSON-LD, and sitemap.xml — must match the
  // canonical domain (zfcanada.com, no www; see the www redirect in
  // next.config.ts). If NEXT_PUBLIC_SITE_URL is set in the deployment
  // environment it overrides this, so check Render's env vars too if this
  // ever needs to change.
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://zfcanada.com").replace(/\/$/, ""),
  navItems: [
    { label: "Overview", href: "/" },
    { label: "Workflow", href: "#workflow" },
    { label: "Stack", href: "#stack" },
  ],
} as const;
