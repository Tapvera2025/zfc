/**
 * Pure types + defaults for site settings — deliberately has NO imports from
 * mongodb.ts or any other server-only module, so client components (Navbar,
 * ServicesPageHeader, Footer) can import this file directly without pulling
 * the MongoDB driver into the browser bundle. The DB-backed read/write
 * functions live in site-settings-store.ts, which imports these from here.
 */

export interface SiteSettings {
  contact: {
    phone: string;
    email: string;
    address: string;
  };
  cta: {
    text: string;
    href: string;
  };
  logo: {
    nav: string;
    footer: string;
  };
  footer: {
    tagline: string;
    description: string;
    copyright: string;
    newsletterHeading: string;
    newsletterSub: string;
  };
}

export const DEFAULT_SETTINGS: SiteSettings = {
  contact: {
    phone: "+1 (905) 858-5589",
    email: "info@zfcanada.com",
    address: "214-808 Britannia Rd W, Mississauga, Ontario L5V 0A7, Canada",
  },
  cta: {
    text: "Get Consultation",
    href: "/book-consultation",
  },
  logo: {
    nav: "/assets/zfc-logo-final-01-1-1_1.webp",
    footer: "/assets/zfc-logo-final-01-1-1_2.webp",
  },
  footer: {
    tagline: "We Speak for you, We make the\nlaw work for you",
    description: "ZF Canada is a leading immigration\nconsultancy firm in Canada.",
    copyright: "Copyright 2026 ZF Canada. All Right Reserved By Tapvera Technologies Pvt. Ltd.",
    newsletterHeading: "Subscribe to our newsletter for the latest updates and insights.",
    newsletterSub: "Stay ahead with the latest updates, insights, and events from ZF Canada.",
  },
};
