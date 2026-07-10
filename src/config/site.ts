export const siteConfig = {
  name: "ZFC",
  description: "A modern Next.js foundation for the ZFC project.",
  // Used for canonical/OG URLs and sitemap.xml. Override with NEXT_PUBLIC_SITE_URL
  // once the production domain is finalized.
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.zfcanada.com").replace(/\/$/, ""),
  navItems: [
    { label: "Overview", href: "/" },
    { label: "Workflow", href: "#workflow" },
    { label: "Stack", href: "#stack" },
  ],
} as const;
