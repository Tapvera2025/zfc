"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { SaveIcon, ExternalLinkIcon, RefreshIcon, CheckIcon } from "@/components/admin/icons";
import { ImageUpload } from "@/components/admin/image-upload";
import { VideoUpload } from "@/components/admin/video-upload";

/* ── Page metadata ─────────────────────────────────────────── */
const PAGE_META: Record<string, { label: string; href: string }> = {
  home:             { label: "Home Page",                    href: "/" },
  about:            { label: "About Us",                     href: "/about" },
  services:         { label: "Services",                     href: "/services" },
  contact:          { label: "Contact Us",                   href: "/contact" },
  "our-client":     { label: "Our Client",                   href: "/our-client" },
  "free-assessment":{ label: "Free Assessment",              href: "/free-assessment" },
  "svc-permanent-residency":        { label: "Service: Permanent Residency",         href: "/services/permanent-residency" },
  "svc-sponsorship":                { label: "Service: Sponsorship",                 href: "/services/sponsorship" },
  "svc-temporary-residence":        { label: "Service: Temporary Residence",         href: "/services/temporary-residence" },
  "svc-refugee-claim":              { label: "Service: Refugee Claim",               href: "/services/refugee-claim" },
  "svc-irb-hearings":               { label: "Service: IRB Hearings & Appeals",      href: "/services/irb-hearings" },
  "svc-refused-applications":       { label: "Service: Refused Applications",        href: "/services/refused-applications" },
  "svc-humanitarian-compassionate": { label: "Service: Humanitarian & Compassionate",href: "/services/humanitarian-compassionate" },
  "svc-inadmissibility":            { label: "Service: Inadmissibility",             href: "/services/inadmissibility" },
  "svc-misrepresentation":          { label: "Service: Misrepresentation",           href: "/services/misrepresentation" },
  "svc-pr-card-citizenship":        { label: "Service: PR Card / Citizenship",       href: "/services/pr-card-citizenship" },
  "book-consultation":              { label: "Book a Consultation",                  href: "/book-consultation" },
  "blog":                           { label: "Blog",                                 href: "/blog" },
};

/* ── Field schemas per page ────────────────────────────────── */
type FieldDef =
  | { type: "text";      path: string; label: string; hint?: string }
  | { type: "textarea";  path: string; label: string; hint?: string; rows?: number }
  | { type: "array";     path: string; label: string; hint?: string; fieldLabel?: string }
  | { type: "cards";         path: string; label: string }
  | { type: "testimonials";  path: string; label: string }
  | { type: "section";       label: string }
  | { type: "stats";         path: string; label: string }
  | { type: "image";         path: string; label: string; hint?: string }
  | { type: "video";         path: string; label: string; hint?: string }
  | { type: "steps";         path: string; label: string }
  | { type: "reviews";       path: string; label: string };

const PAGE_FIELDS: Record<string, FieldDef[]> = {
  home: [
    { type: "section",  label: "Hero" },
    { type: "textarea", path: "hero.title",    label: "Hero Title",    rows: 2, hint: "Use \\n for line breaks." },
    { type: "textarea", path: "hero.subtitle", label: "Hero Subtitle", rows: 3 },
    { type: "text",     path: "hero.ctaText",  label: "CTA Button Text" },
    { type: "text",     path: "hero.ctaHref",  label: "CTA Button Link" },
    { type: "video",    path: "hero.videoUrl", label: "Background Video" },
    { type: "section",  label: "About Section" },
    { type: "text",     path: "about.heading",   label: "Heading" },
    { type: "textarea", path: "about.body",      label: "Body Text", rows: 4 },
    { type: "text",     path: "about.highlight", label: "Highlight Text" },
    { type: "section",  label: "Stats" },
    { type: "stats",    path: "stats",           label: "Stats (label + value pairs)" },
    { type: "section",  label: "Who We Are Section" },
    { type: "text",     path: "whyWeAre.heading",          label: "Heading", hint: "Use \\n for line breaks." },
    { type: "array",    path: "whyWeAre.introParagraphs",  label: "Intro Paragraphs", fieldLabel: "Paragraph" },
    { type: "array",    path: "whyWeAre.services",         label: "Service List", fieldLabel: "Service" },
    { type: "textarea", path: "whyWeAre.closingParagraph", label: "Closing Paragraph", rows: 3 },
    { type: "text",     path: "whyWeAre.ctaText",          label: "CTA Button Text" },
    { type: "text",     path: "whyWeAre.ctaHref",          label: "CTA Button Link" },
    { type: "image",    path: "whyWeAre.image",            label: "Image" },
    { type: "section",  label: "Countries Section" },
    { type: "textarea", path: "countries.heading",    label: "Heading", rows: 3, hint: "Use \\n for line breaks." },
    { type: "textarea", path: "countries.body",       label: "Body Text", rows: 2 },
    { type: "text",     path: "countries.otherCount", label: "Other Countries Count (e.g. 50+)" },
    { type: "section",      label: "Services Section" },
    { type: "text",         path: "servicesSection.heading", label: "Section Heading" },
    { type: "textarea",     path: "servicesSection.intro",   label: "Intro Text", rows: 3 },
    { type: "cards",        path: "servicesSection.cards",   label: "Service Cards" },
    { type: "section",      label: "Testimonials Section" },
    { type: "text",         path: "testimonialsSection.heading",    label: "Section Heading" },
    { type: "textarea",     path: "testimonialsSection.subheading", label: "Sub-heading", rows: 2 },
    { type: "testimonials", path: "testimonials",                   label: "Review Cards" },
    { type: "section",  label: "Visa Steps Section" },
    { type: "text",     path: "visaStepsSection.heading", label: "Section Heading" },
    { type: "text",     path: "visaStepsSection.ctaText", label: "Bottom CTA Text" },
    { type: "steps",    path: "visaStepsSection.steps",   label: "Steps" },
    { type: "section",  label: "Video Testimonials Section" },
    { type: "reviews",  path: "videoTestimonialsSection.reviews", label: "Reviews" },
    { type: "section",  label: "FAQ Section" },
    { type: "text",     path: "faqSection.heading",   label: "Section Heading" },
    { type: "array",    path: "faqSection.questions", label: "Questions", fieldLabel: "Question" },
    { type: "array",    path: "faqSection.answers",   label: "Answers", fieldLabel: "Answer", hint: "Matched to questions by position — leave blank to use the generic fallback answer." },
    { type: "section",  label: "Map Section" },
    { type: "text",     path: "mapSection.embedUrl", label: "Google Maps Embed URL", hint: "The full https://www.google.com/maps?...&output=embed link." },
  ],
  about: [
    { type: "section",  label: "Hero" },
    { type: "text",     path: "hero.title",      label: "Hero Title" },
    { type: "section",  label: "Intro" },
    { type: "text",     path: "intro.heading",   label: "Heading" },
    { type: "textarea", path: "intro.body",      label: "Body Text", rows: 5, hint: "Separate paragraphs with a blank line." },
    { type: "image",    path: "intro.image",     label: "Image" },
    { type: "section",  label: "Our Commitment" },
    { type: "text",     path: "commitment.commitmentHeading",    label: "Heading" },
    { type: "array",    path: "commitment.commitmentParagraphs", label: "Paragraphs", fieldLabel: "Paragraph" },
    { type: "image",    path: "commitment.commitmentImage",      label: "Image" },
    { type: "section",  label: "We Care" },
    { type: "text",     path: "commitment.careHeading",    label: "Heading" },
    { type: "array",    path: "commitment.careParagraphs", label: "Paragraphs", fieldLabel: "Paragraph" },
    { type: "image",    path: "commitment.careImage",      label: "Image" },
  ],
  services: [
    { type: "section",  label: "Hero" },
    { type: "text",     path: "hero.title",      label: "Hero Title" },
    { type: "section",  label: "Intro" },
    { type: "text",     path: "intro.heading",   label: "Section Heading" },
    { type: "textarea", path: "intro.body",      label: "Intro Body", rows: 4, hint: "Optional — only appears under the heading when filled in." },
  ],
  "our-client": [
    { type: "section",  label: "Hero" },
    { type: "text",     path: "hero.title",      label: "Hero Title" },
    { type: "section",  label: "Intro Section" },
    { type: "text",     path: "intro.heading",   label: "Heading" },
    { type: "array",    path: "intro.paragraphs", label: "Body Paragraphs", fieldLabel: "Paragraph" },
  ],
  contact: [
    { type: "section",  label: "Hero" },
    { type: "text",     path: "hero.title",          label: "Hero Title" },
    { type: "section",  label: "Find Our Office Section" },
    { type: "text",     path: "office.heading",      label: "Section Heading" },
    { type: "text",     path: "office.sub",          label: "Sub-heading" },
    { type: "text",     path: "office.phone",        label: "Phone Number" },
    { type: "text",     path: "office.email",        label: "Email Address" },
    { type: "textarea", path: "office.address",      label: "Office Address", rows: 3, hint: "Use \\n for line breaks." },
    { type: "text",     path: "office.mapEmbedUrl",  label: "Google Maps Embed URL" },
    { type: "section",  label: "Contact Form Section" },
    { type: "text",     path: "formSection.heading", label: "Section Heading" },
    { type: "text",     path: "formSection.sub",     label: "Sub-heading" },
    { type: "section",  label: "CTA Banner" },
    { type: "textarea", path: "cta.heading",         label: "Heading", rows: 2, hint: "Use \\n for line breaks." },
    { type: "text",     path: "cta.text",            label: "Body Text" },
    { type: "text",     path: "cta.buttonText",      label: "Button Text" },
    { type: "text",     path: "cta.buttonHref",      label: "Button Link" },
  ],
  "free-assessment": [
    { type: "section",  label: "Hero" },
    { type: "text",     path: "hero.title",        label: "Hero Title" },
    { type: "section",  label: "Form Intro" },
    { type: "text",     path: "intro.heading",     label: "Heading" },
    { type: "textarea", path: "intro.body",        label: "Intro Body", rows: 3 },
    { type: "section",  label: "Form" },
    { type: "text",     path: "submitButtonText",  label: "Submit Button Text" },
  ],
};

const SVC_HEADING_HINT = "Use \\n for line breaks — last line is bolded.";

PAGE_FIELDS["svc-permanent-residency"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
  { type: "section", label: "Intro" },
  { type: "textarea", path: "intro.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "text", path: "intro.subheading", label: "Sub-heading" },
  { type: "textarea", path: "intro.body", label: "Body Text", rows: 6, hint: "Separate paragraphs with a blank line." },
  { type: "text", path: "intro.ctaText", label: "CTA Button Text" },
  { type: "image", path: "intro.image", label: "Image" },
  { type: "section", label: "Benefits Section" },
  { type: "textarea", path: "benefits.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "benefits.intro", label: "Intro Text", rows: 3 },
  { type: "image", path: "benefits.image", label: "Image" },
  { type: "section", label: "Benefit List" },
  { type: "text", path: "benefitList.heading", label: "Heading" },
  { type: "steps", path: "benefitList.items", label: "Benefits (title + description)" },
  { type: "section", label: "Eligibility Requirements" },
  { type: "textarea", path: "eligibility.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "image", path: "eligibility.image", label: "Image" },
  { type: "textarea", path: "eligibility.body", label: "Body Text", rows: 6, hint: "Separate paragraphs with a blank line." },
  { type: "text", path: "eligibility.ctaText", label: "CTA Button Text" },
  { type: "section", label: "Basic Eligibility" },
  { type: "textarea", path: "basic.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "image", path: "basic.image", label: "Image" },
  { type: "textarea", path: "basic.intro", label: "Intro Text", rows: 3 },
  { type: "steps", path: "basic.items", label: "Requirements (title + description)" },
  { type: "textarea", path: "basic.closing", label: "Closing Text", rows: 2 },
  { type: "section", label: "Common Refusal Reasons" },
  { type: "textarea", path: "refusals.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "image", path: "refusals.image", label: "Image" },
  { type: "text", path: "refusals.intro", label: "Intro Text" },
  { type: "array", path: "refusals.list", label: "Refusal Reasons", fieldLabel: "Reason" },
  { type: "textarea", path: "refusals.closing", label: "Closing Text", rows: 2 },
  { type: "section", label: "Closing CTA" },
  { type: "textarea", path: "process.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "process.body", label: "Body Text", rows: 3 },
];

PAGE_FIELDS["svc-sponsorship"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
  { type: "section", label: "Intro" },
  { type: "textarea", path: "intro.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "text", path: "intro.subheading", label: "Sub-heading" },
  { type: "textarea", path: "intro.body", label: "Body Text", rows: 3 },
  { type: "steps", path: "intro.items", label: "Key Points (title + description)" },
  { type: "text", path: "intro.ctaText", label: "CTA Button Text" },
  { type: "image", path: "intro.image", label: "Image" },
  { type: "section", label: "Who Qualifies" },
  { type: "textarea", path: "qualifies.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "image", path: "qualifies.image", label: "Image" },
  { type: "textarea", path: "qualifies.body", label: "Body Text", rows: 5, hint: "Separate paragraphs with a blank line." },
  { type: "steps", path: "qualifies.items", label: "Eligible Relationships (title + description)" },
  { type: "array", path: "qualifies.criteria", label: "Sponsor Criteria", fieldLabel: "Criterion" },
  { type: "textarea", path: "qualifies.closing", label: "Closing Text", rows: 2 },
  { type: "text", path: "qualifies.ctaText", label: "CTA Button Text" },
  { type: "section", label: "Sponsorship Programs" },
  { type: "steps", path: "programs.items", label: "Programs (title + description)" },
  { type: "image", path: "programs.image", label: "Image" },
  { type: "section", label: "Why Families Trust Us" },
  { type: "textarea", path: "trust.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "trust.intro", label: "Intro Text", rows: 2 },
  { type: "array", path: "trust.list", label: "Reasons", fieldLabel: "Reason" },
  { type: "textarea", path: "trust.closing", label: "Closing Text", rows: 2 },
  { type: "textarea", path: "trust.ctaHeading", label: "CTA Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "trust.ctaText", label: "CTA Body Text", rows: 3 },
  { type: "section", label: "FAQ" },
  { type: "array", path: "faq.questions", label: "Questions", fieldLabel: "Question" },
];

PAGE_FIELDS["svc-temporary-residence"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
  { type: "section", label: "Intro" },
  { type: "textarea", path: "intro.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "text", path: "intro.subheading", label: "Sub-heading" },
  { type: "textarea", path: "intro.body", label: "Body Text", rows: 4 },
  { type: "text", path: "intro.ctaText", label: "CTA Button Text" },
  { type: "image", path: "intro.image", label: "Image" },
  { type: "section", label: "Services" },
  { type: "textarea", path: "services.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "services.body", label: "Body Text", rows: 3 },
  { type: "image", path: "services.image", label: "Image" },
  { type: "section", label: "Application Types" },
  { type: "steps", path: "applications.items", label: "Application Types (title + description)" },
  { type: "section", label: "Common Refusal Reasons" },
  { type: "textarea", path: "refusals.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "image", path: "refusals.image", label: "Image" },
  { type: "textarea", path: "refusals.body", label: "Body Text", rows: 3 },
  { type: "text", path: "refusals.listLabel", label: "List Label" },
  { type: "array", path: "refusals.list", label: "Refusal Reasons", fieldLabel: "Reason" },
  { type: "textarea", path: "refusals.closing", label: "Closing Text", rows: 2 },
  { type: "text", path: "refusals.ctaText", label: "CTA Button Text" },
  { type: "section", label: "Key Documents" },
  { type: "textarea", path: "documents.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "image", path: "documents.image", label: "Image" },
  { type: "steps", path: "documents.items", label: "Documents (title + description)" },
  { type: "section", label: "Closing CTA" },
  { type: "textarea", path: "process.helpHeading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "process.helpBody", label: "Body Text", rows: 3 },
  { type: "section", label: "FAQ" },
  { type: "array", path: "faq.questions", label: "Questions", fieldLabel: "Question" },
];

PAGE_FIELDS["svc-refugee-claim"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
  { type: "section", label: "Intro" },
  { type: "textarea", path: "intro.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "text", path: "intro.subheading", label: "Sub-heading" },
  { type: "textarea", path: "intro.body", label: "Body Text", rows: 4 },
  { type: "image", path: "intro.image", label: "Image" },
  { type: "section", label: "Eligibility" },
  { type: "textarea", path: "eligibility.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "image", path: "eligibility.image", label: "Image" },
  { type: "textarea", path: "eligibility.body", label: "Body Text", rows: 4 },
  { type: "section", label: "Claim Process" },
  { type: "text", path: "process.heading", label: "Heading" },
  { type: "steps", path: "process.steps", label: "Steps (title + description)" },
  { type: "text", path: "process.ctaText", label: "CTA Button Text" },
  { type: "section", label: "Common Refusal Reasons" },
  { type: "text", path: "refusals.heading", label: "Heading" },
  { type: "array", path: "refusals.list", label: "Refusal Reasons", fieldLabel: "Reason" },
  { type: "image", path: "refusals.image", label: "Image" },
  { type: "section", label: "Strengthening Your Claim" },
  { type: "text", path: "strengthen.heading", label: "Heading" },
  { type: "textarea", path: "strengthen.body", label: "Body Text", rows: 5, hint: "Separate paragraphs with a blank line." },
  { type: "image", path: "strengthen.image", label: "Image" },
  { type: "section", label: "Closing CTA" },
  { type: "textarea", path: "start.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "start.body", label: "Body Text", rows: 3 },
  { type: "section", label: "FAQ" },
  { type: "array", path: "faq.questions", label: "Questions", fieldLabel: "Question" },
];

PAGE_FIELDS["svc-irb-hearings"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
  { type: "section", label: "Intro" },
  { type: "textarea", path: "intro.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "text", path: "intro.subheading", label: "Sub-heading" },
  { type: "textarea", path: "intro.body", label: "Body Text", rows: 6, hint: "Separate paragraphs with a blank line." },
  { type: "image", path: "intro.image", label: "Image" },
  { type: "section", label: "What Is the IRB" },
  { type: "textarea", path: "board.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "image", path: "board.image", label: "Image" },
  { type: "textarea", path: "board.body", label: "Body Text", rows: 4 },
  { type: "section", label: "Our Services" },
  { type: "textarea", path: "services.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "image", path: "services.image", label: "Image" },
  { type: "section", label: "IRB Divisions" },
  { type: "steps", path: "divisions.items", label: "Divisions (title + description)" },
  { type: "section", label: "What Happens at a Hearing" },
  { type: "text", path: "hearing.heading", label: "Heading" },
  { type: "text", path: "hearing.intro", label: "Intro Text" },
  { type: "array", path: "hearing.list", label: "Hearing Steps", fieldLabel: "Step" },
  { type: "image", path: "hearing.image", label: "Image" },
  { type: "section", label: "Closing" },
  { type: "text", path: "closing.heading", label: "Heading" },
  { type: "image", path: "closing.image", label: "Image" },
  { type: "array", path: "closing.mistakes", label: "Common Mistakes", fieldLabel: "Mistake" },
  { type: "textarea", path: "closing.consultationHeading", label: "CTA Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "closing.consultationBody", label: "CTA Body Text", rows: 4 },
  { type: "image", path: "closing.consultationImage", label: "CTA Image" },
  { type: "section", label: "FAQ" },
  { type: "array", path: "faq.questions", label: "Questions", fieldLabel: "Question" },
];

PAGE_FIELDS["svc-refused-applications"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
  { type: "section", label: "Main Content" },
  { type: "textarea", path: "main.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "text", path: "main.subheading", label: "Sub-heading" },
  { type: "textarea", path: "main.body", label: "Body Text", rows: 6, hint: "Separate paragraphs with a blank line." },
  { type: "text", path: "main.ctaText", label: "CTA Button Text" },
  { type: "image", path: "main.image", label: "Image" },
  { type: "section", label: "Common Refusal Reasons" },
  { type: "text", path: "reasons.heading", label: "Heading" },
  { type: "textarea", path: "reasons.intro", label: "Intro Text", rows: 3 },
  { type: "steps", path: "reasons.items", label: "Reasons (title + description)" },
  { type: "textarea", path: "reasons.closing", label: "Closing Text", rows: 2 },
  { type: "section", label: "Our Approach" },
  { type: "textarea", path: "approach.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "approach.body", label: "Body Text", rows: 6, hint: "Separate paragraphs with a blank line." },
  { type: "image", path: "approach.image", label: "Image" },
  { type: "section", label: "FAQ" },
  { type: "array", path: "faq.questions", label: "Questions", fieldLabel: "Question" },
];

PAGE_FIELDS["svc-humanitarian-compassionate"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
  { type: "section", label: "Intro" },
  { type: "textarea", path: "intro.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "text", path: "intro.subheading", label: "Sub-heading" },
  { type: "textarea", path: "intro.body", label: "Body Text", rows: 3 },
  { type: "text", path: "intro.listLabel", label: "List Label" },
  { type: "steps", path: "intro.items", label: "Key Points (title + description)" },
  { type: "textarea", path: "intro.closing", label: "Closing Text", rows: 2 },
  { type: "image", path: "intro.image", label: "Image" },
  { type: "section", label: "Eligibility" },
  { type: "text", path: "eligibility.heading", label: "Heading" },
  { type: "textarea", path: "eligibility.body", label: "Body Text", rows: 2 },
  { type: "text", path: "eligibility.eligibleLabel", label: "Eligible List Label" },
  { type: "array", path: "eligibility.eligible", label: "Eligible If…", fieldLabel: "Point" },
  { type: "text", path: "eligibility.ineligibleLabel", label: "Ineligible List Label" },
  { type: "array", path: "eligibility.ineligible", label: "Not Eligible If…", fieldLabel: "Point" },
  { type: "textarea", path: "eligibility.closing", label: "Closing Text", rows: 2 },
  { type: "section", label: "Common Cases" },
  { type: "text", path: "common.heading", label: "Heading" },
  { type: "image", path: "common.image", label: "Image" },
  { type: "textarea", path: "common.intro", label: "Intro Text", rows: 2 },
  { type: "steps", path: "common.items", label: "Cases (title + description)" },
  { type: "textarea", path: "common.closing", label: "Closing Text", rows: 3 },
  { type: "section", label: "Strengthening Circumstances" },
  { type: "text", path: "strengthen.heading", label: "Heading" },
  { type: "textarea", path: "strengthen.intro", label: "Intro Text", rows: 2 },
  { type: "array", path: "strengthen.circumstances", label: "Circumstances", fieldLabel: "Circumstance" },
  { type: "image", path: "strengthen.image", label: "Image" },
  { type: "text", path: "strengthen.evidenceHeading", label: "Evidence Heading" },
  { type: "text", path: "strengthen.evidenceIntro", label: "Evidence Intro" },
  { type: "array", path: "strengthen.evidence", label: "Supporting Evidence", fieldLabel: "Evidence" },
  { type: "textarea", path: "strengthen.evidenceClosing", label: "Evidence Closing Text", rows: 2 },
  { type: "text", path: "strengthen.processingHeading", label: "Processing Heading" },
  { type: "textarea", path: "strengthen.processingBody", label: "Processing Body Text", rows: 4 },
  { type: "section", label: "FAQ" },
  { type: "array", path: "faq.questions", label: "Questions", fieldLabel: "Question" },
];

PAGE_FIELDS["svc-inadmissibility"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
  { type: "section", label: "Intro" },
  { type: "textarea", path: "intro.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "intro.body", label: "Body Text", rows: 6, hint: "Separate paragraphs with a blank line." },
  { type: "image", path: "intro.image", label: "Image" },
  { type: "section", label: "Admissibility Services" },
  { type: "textarea", path: "admissibility.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "admissibility.body", label: "Body Text", rows: 3 },
  { type: "text", path: "admissibility.listLabel", label: "List Label" },
  { type: "steps", path: "admissibility.items", label: "Services (title + description)" },
  { type: "textarea", path: "admissibility.closing", label: "Closing Text", rows: 2 },
  { type: "text", path: "admissibility.ctaText", label: "CTA Button Text" },
  { type: "image", path: "admissibility.image", label: "Image" },
  { type: "section", label: "Why Someone May Become Inadmissible" },
  { type: "textarea", path: "reasons.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "text", path: "reasons.intro", label: "Intro Text" },
  { type: "steps", path: "reasons.items", label: "Reasons (title + description)" },
  { type: "textarea", path: "reasons.closing", label: "Closing Text", rows: 2 },
  { type: "image", path: "reasons.image", label: "Image" },
  { type: "textarea", path: "reasons.ctaHeading", label: "CTA Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "reasons.ctaText", label: "CTA Body Text", rows: 3 },
  { type: "section", label: "FAQ" },
  { type: "array", path: "faq.questions", label: "Questions", fieldLabel: "Question" },
];

PAGE_FIELDS["svc-misrepresentation"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
  { type: "section", label: "Intro" },
  { type: "textarea", path: "intro.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "text", path: "intro.subheading", label: "Sub-heading" },
  { type: "textarea", path: "intro.body", label: "Body Text", rows: 3 },
  { type: "text", path: "intro.listLabel", label: "List Label" },
  { type: "array", path: "intro.list", label: "Examples", fieldLabel: "Example" },
  { type: "textarea", path: "intro.closing", label: "Closing Text", rows: 3 },
  { type: "text", path: "intro.ctaText", label: "CTA Button Text" },
  { type: "image", path: "intro.image", label: "Image" },
  { type: "section", label: "If You Are Accused" },
  { type: "textarea", path: "accused.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "accused.body", label: "Body Text", rows: 8, hint: "Separate paragraphs with a blank line." },
  { type: "image", path: "accused.image", label: "Image" },
  { type: "section", label: "Can It Be Challenged" },
  { type: "textarea", path: "challenge.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "challenge.intro", label: "Intro Text", rows: 2 },
  { type: "steps", path: "challenge.items", label: "Options (title + description)" },
  { type: "text", path: "challenge.ctaText", label: "CTA Button Text" },
  { type: "section", label: "Why Trust ZF Canada" },
  { type: "textarea", path: "trust.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "trust.text", label: "Body Text", rows: 4 },
  { type: "textarea", path: "trust.ctaHeading", label: "CTA Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "trust.ctaText", label: "CTA Body Text", rows: 4 },
  { type: "section", label: "FAQ" },
  { type: "array", path: "faq.questions", label: "Questions", fieldLabel: "Question" },
];

PAGE_FIELDS["svc-pr-card-citizenship"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
  { type: "section", label: "Intro" },
  { type: "textarea", path: "intro.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "text", path: "intro.subheading", label: "Sub-heading" },
  { type: "textarea", path: "intro.body", label: "Body Text", rows: 4 },
  { type: "text", path: "intro.ctaText", label: "CTA Button Text" },
  { type: "image", path: "intro.image", label: "Image" },
  { type: "section", label: "Benefits" },
  { type: "textarea", path: "benefits.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "benefits.intro", label: "Intro Text", rows: 3 },
  { type: "image", path: "benefits.image", label: "Image" },
  { type: "text", path: "benefits.listLabel", label: "List Label" },
  { type: "steps", path: "benefits.items", label: "Benefits (title + description)" },
  { type: "textarea", path: "benefits.closing", label: "Closing Text", rows: 2 },
  { type: "section", label: "Citizenship Eligibility" },
  { type: "text", path: "citizenship.heading", label: "Heading" },
  { type: "image", path: "citizenship.image", label: "Image" },
  { type: "textarea", path: "citizenship.body", label: "Body Text", rows: 5 },
  { type: "text", path: "citizenship.ctaText", label: "CTA Button Text" },
  { type: "section", label: "Common Issues Checklist" },
  { type: "textarea", path: "checklist.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "array", path: "checklist.list", label: "Common Issues", fieldLabel: "Issue" },
  { type: "textarea", path: "checklist.closing", label: "Closing Text", rows: 2 },
  { type: "section", label: "Closing CTA" },
  { type: "textarea", path: "help.heading", label: "Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "help.ctaHeading", label: "CTA Heading", rows: 2, hint: SVC_HEADING_HINT },
  { type: "textarea", path: "help.ctaText", label: "CTA Body Text", rows: 3 },
  { type: "section", label: "FAQ" },
  { type: "array", path: "faq.questions", label: "Questions", fieldLabel: "Question" },
];

PAGE_FIELDS["book-consultation"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
];

PAGE_FIELDS["blog"] = [
  { type: "section", label: "Hero" },
  { type: "text", path: "hero.title", label: "Hero Title" },
  { type: "section", label: "Articles Section" },
  { type: "text", path: "main.heading", label: "Section Heading" },
];

/* ── Deep get / set by dot-path ──────────────────────────────── */
function deepGet(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object") return (acc as Record<string, unknown>)[key];
    return undefined;
  }, obj);
}

function deepSet(obj: Record<string, unknown>, path: string, value: unknown): Record<string, unknown> {
  const keys = path.split(".");
  const result = structuredClone(obj);
  let cur: Record<string, unknown> = result;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (!cur[k] || typeof cur[k] !== "object") cur[k] = {};
    cur = cur[k] as Record<string, unknown>;
  }
  cur[keys[keys.length - 1]] = value;
  return result;
}

/* ── Stat row editor ─────────────────────────────────────────── */
function StatsEditor({
  value,
  onChange,
}: {
  value: { label: string; value: string }[];
  onChange: (v: { label: string; value: string }[]) => void;
}) {
  const rows = Array.isArray(value) ? value : [];
  function update(i: number, field: "label" | "value", v: string) {
    const next = rows.map((r, idx) => idx === i ? { ...r, [field]: v } : r);
    onChange(next);
  }
  function add() { onChange([...rows, { label: "", value: "" }]); }
  function remove(i: number) { onChange(rows.filter((_, idx) => idx !== i)); }

  return (
    <div className="space-y-2">
      {rows.map((row, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            className="flex-1 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
            placeholder="Label (e.g. Years of Experience)"
            value={row.label}
            onChange={(e) => update(i, "label", e.target.value)}
          />
          <input
            className="w-28 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
            placeholder="Value (e.g. 25+)"
            value={row.value}
            onChange={(e) => update(i, "value", e.target.value)}
          />
          <button
            onClick={() => remove(i)}
            className="rounded p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600 transition-colors"
            title="Remove"
          >✕</button>
        </div>
      ))}
      <button
        onClick={add}
        className="mt-1 rounded-md border border-dashed border-zinc-300 px-3 py-1.5 text-xs text-zinc-500 hover:border-red-300 hover:text-red-600 transition-colors w-full"
      >
        + Add stat
      </button>
    </div>
  );
}

/* ── Steps editor (title + body pairs, reorderable) ───────────── */
type Step = { title: string; body: string };

function StepsEditor({
  value,
  onChange,
}: {
  value: Step[];
  onChange: (v: Step[]) => void;
}) {
  const rows = Array.isArray(value) ? value : [];
  function update(i: number, field: keyof Step, v: string) {
    onChange(rows.map((r, idx) => idx === i ? { ...r, [field]: v } : r));
  }
  function add() { onChange([...rows, { title: "", body: "" }]); }
  function remove(i: number) { onChange(rows.filter((_, idx) => idx !== i)); }
  function move(i: number, dir: -1 | 1) {
    const next = [...rows];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div className="space-y-3">
      {rows.map((step, i) => (
        <div key={i} className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-500">Step {i + 1}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => move(i, -1)} disabled={i === 0}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-zinc-700 disabled:opacity-20">▲</button>
              <button onClick={() => move(i, 1)} disabled={i === rows.length - 1}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-zinc-700 disabled:opacity-20">▼</button>
              <button onClick={() => remove(i)}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-red-600">✕</button>
            </div>
          </div>
          <div className="space-y-2">
            <input
              className="block w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
              placeholder="Step title"
              value={step.title}
              onChange={(e) => update(i, "title", e.target.value)}
            />
            <textarea
              className="block w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100 resize-y"
              rows={2}
              placeholder="Step description"
              value={step.body}
              onChange={(e) => update(i, "body", e.target.value)}
            />
          </div>
        </div>
      ))}
      <button
        onClick={add}
        className="mt-1 rounded-md border border-dashed border-zinc-300 px-3 py-1.5 text-xs text-zinc-500 hover:border-red-300 hover:text-red-600 transition-colors w-full"
      >
        + Add step
      </button>
    </div>
  );
}

/* ── Reviews editor (text testimonials, no photo) ──────────────── */
type Review = { text: string; name: string; role: string; rating: number };

function ReviewsEditor({
  value,
  onChange,
}: {
  value: Review[];
  onChange: (v: Review[]) => void;
}) {
  const rows = Array.isArray(value) ? value : [];
  function update(i: number, field: keyof Review, v: string | number) {
    onChange(rows.map((r, idx) => idx === i ? { ...r, [field]: v } : r));
  }
  function add() { onChange([...rows, { text: "", name: "", role: "", rating: 5 }]); }
  function remove(i: number) { onChange(rows.filter((_, idx) => idx !== i)); }
  function move(i: number, dir: -1 | 1) {
    const next = [...rows];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div className="space-y-3">
      {rows.map((review, i) => (
        <div key={i} className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-500">Review {i + 1}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => move(i, -1)} disabled={i === 0}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-zinc-700 disabled:opacity-20">▲</button>
              <button onClick={() => move(i, 1)} disabled={i === rows.length - 1}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-zinc-700 disabled:opacity-20">▼</button>
              <button onClick={() => remove(i)}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-red-600">✕</button>
            </div>
          </div>
          <div className="space-y-2">
            <textarea
              className="block w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100 resize-y"
              rows={3}
              placeholder="Review text"
              value={review.text}
              onChange={(e) => update(i, "text", e.target.value)}
            />
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
                placeholder="Name"
                value={review.name}
                onChange={(e) => update(i, "name", e.target.value)}
              />
              <input
                className="flex-1 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
                placeholder="Role (e.g. Client)"
                value={review.role}
                onChange={(e) => update(i, "role", e.target.value)}
              />
              <select
                className="w-24 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
                value={review.rating}
                onChange={(e) => update(i, "rating", Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n} ★</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      ))}
      <button
        onClick={add}
        className="mt-1 rounded-md border border-dashed border-zinc-300 px-3 py-1.5 text-xs text-zinc-500 hover:border-red-300 hover:text-red-600 transition-colors w-full"
      >
        + Add review
      </button>
    </div>
  );
}

/* ── Array editor ────────────────────────────────────────────── */
function ArrayEditor({
  value,
  onChange,
  fieldLabel = "Item",
}: {
  value: string[];
  onChange: (v: string[]) => void;
  fieldLabel?: string;
}) {
  const rows = Array.isArray(value) ? value : [];
  function update(i: number, v: string) { onChange(rows.map((r, idx) => idx === i ? v : r)); }
  function add() { onChange([...rows, ""]); }
  function remove(i: number) { onChange(rows.filter((_, idx) => idx !== i)); }
  function move(i: number, dir: -1 | 1) {
    const next = [...rows];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div className="space-y-2">
      {rows.map((row, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className="flex flex-col gap-0.5 pt-1">
            <button onClick={() => move(i, -1)} disabled={i === 0}
              className="rounded px-1 text-zinc-300 hover:text-zinc-600 disabled:opacity-20 transition-colors text-xs leading-none">▲</button>
            <button onClick={() => move(i, 1)} disabled={i === rows.length - 1}
              className="rounded px-1 text-zinc-300 hover:text-zinc-600 disabled:opacity-20 transition-colors text-xs leading-none">▼</button>
          </div>
          <textarea
            className="flex-1 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100 resize-y"
            rows={3}
            placeholder={`${fieldLabel} ${i + 1}`}
            value={row}
            onChange={(e) => update(i, e.target.value)}
          />
          <button
            onClick={() => remove(i)}
            className="rounded p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600 transition-colors mt-1"
            title="Remove"
          >✕</button>
        </div>
      ))}
      <button
        onClick={add}
        className="mt-1 rounded-md border border-dashed border-zinc-300 px-3 py-1.5 text-xs text-zinc-500 hover:border-red-300 hover:text-red-600 transition-colors w-full"
      >
        + Add {fieldLabel.toLowerCase()}
      </button>
    </div>
  );
}

/* ── Cards editor ────────────────────────────────────────────── */
type ServiceCard = { title: string; description: string; href: string; image?: string };

function CardsEditor({
  value,
  onChange,
}: {
  value: ServiceCard[];
  onChange: (v: ServiceCard[]) => void;
}) {
  const cards = Array.isArray(value) ? value : [];

  function update(i: number, field: keyof ServiceCard, v: string) {
    onChange(cards.map((c, idx) => idx === i ? { ...c, [field]: v } : c));
  }
  function add() {
    onChange([...cards, { title: "", description: "", href: "", image: "" }]);
  }
  function remove(i: number) {
    onChange(cards.filter((_, idx) => idx !== i));
  }
  function move(i: number, dir: -1 | 1) {
    const next = [...cards];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div className="space-y-3">
      {cards.map((card, i) => (
        <div key={i} className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-500">Card {i + 1}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => move(i, -1)} disabled={i === 0}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-zinc-700 disabled:opacity-20">▲</button>
              <button onClick={() => move(i, 1)} disabled={i === cards.length - 1}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-zinc-700 disabled:opacity-20">▼</button>
              <button onClick={() => remove(i)}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-red-600">✕</button>
            </div>
          </div>
          <div className="space-y-2">
            <input
              className="block w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
              placeholder="Title"
              value={card.title}
              onChange={(e) => update(i, "title", e.target.value)}
            />
            <textarea
              className="block w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100 resize-y"
              rows={2}
              placeholder="Description"
              value={card.description}
              onChange={(e) => update(i, "description", e.target.value)}
            />
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-500">Image</label>
              <ImageUpload
                value={card.image ?? ""}
                onChange={(v) => update(i, "image", v)}
                folder="pages"
              />
            </div>
            <input
              className="block w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-500 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
              placeholder="Link (e.g. /services/refused-applications)"
              value={card.href}
              onChange={(e) => update(i, "href", e.target.value)}
            />
          </div>
        </div>
      ))}
      <button
        onClick={add}
        className="mt-1 rounded-md border border-dashed border-zinc-300 px-3 py-1.5 text-xs text-zinc-500 hover:border-red-300 hover:text-red-600 transition-colors w-full"
      >
        + Add card
      </button>
    </div>
  );
}

/* ── Testimonials editor ─────────────────────────────────────── */
type TestimonialCard = { photo: string; text: string; name: string; role: string; rating: number };

function TestimonialsEditor({
  value,
  onChange,
}: {
  value: TestimonialCard[];
  onChange: (v: TestimonialCard[]) => void;
}) {
  const cards = Array.isArray(value) ? value : [];

  function update(i: number, field: keyof TestimonialCard, v: string | number) {
    onChange(cards.map((c, idx) => idx === i ? { ...c, [field]: v } : c));
  }
  function add() {
    onChange([...cards, { photo: "", text: "", name: "", role: "", rating: 5 }]);
  }
  function remove(i: number) {
    onChange(cards.filter((_, idx) => idx !== i));
  }
  function move(i: number, dir: -1 | 1) {
    const next = [...cards];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div className="space-y-3">
      {cards.map((card, i) => (
        <div key={i} className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-500">Review {i + 1}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => move(i, -1)} disabled={i === 0}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-zinc-700 disabled:opacity-20">▲</button>
              <button onClick={() => move(i, 1)} disabled={i === cards.length - 1}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-zinc-700 disabled:opacity-20">▼</button>
              <button onClick={() => remove(i)}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-400 hover:text-red-600">✕</button>
            </div>
          </div>
          <div className="space-y-2">
            <textarea
              className="block w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100 resize-y"
              rows={3}
              placeholder="Review text"
              value={card.text}
              onChange={(e) => update(i, "text", e.target.value)}
            />
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
                placeholder="Name"
                value={card.name}
                onChange={(e) => update(i, "name", e.target.value)}
              />
              <input
                className="flex-1 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
                placeholder="Role (e.g. Student)"
                value={card.role}
                onChange={(e) => update(i, "role", e.target.value)}
              />
              <select
                className="w-24 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
                value={card.rating}
                onChange={(e) => update(i, "rating", Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n} ★</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-500">Photo (optional)</label>
              <ImageUpload
                value={card.photo ?? ""}
                onChange={(v) => update(i, "photo", v)}
                folder="pages"
              />
            </div>
          </div>
        </div>
      ))}
      <button
        onClick={add}
        className="mt-1 rounded-md border border-dashed border-zinc-300 px-3 py-1.5 text-xs text-zinc-500 hover:border-red-300 hover:text-red-600 transition-colors w-full"
      >
        + Add review
      </button>
    </div>
  );
}

/* ── Main editor page ────────────────────────────────────────── */
export default function PageEditorPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params.slug;

  const meta    = PAGE_META[slug];
  const fields  = PAGE_FIELDS[slug];

  const [content, setContent]   = useState<Record<string, unknown>>({});
  const [loading, setLoading]   = useState(true);
  const [saving,  setSaving]    = useState(false);
  const [saved,   setSaved]     = useState(false);
  const [error,   setError]     = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch(`/api/content/${slug}`);
      const json = await res.json();
      if (json.success) setContent(json.data as Record<string, unknown>);
    } catch {
      setError("Failed to load content.");
    }
    setLoading(false);
  }, [slug]);

  useEffect(() => { load(); }, [load]);

  if (!meta || !fields) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <p className="text-2xl">🤔</p>
        <p className="mt-3 text-sm text-zinc-500">Unknown page slug: <code>{slug}</code></p>
        <button onClick={() => router.back()} className="mt-4 text-sm text-red-600 hover:underline">← Go back</button>
      </div>
    );
  }

  function handleChange(path: string, value: unknown) {
    setContent((prev) => deepSet(prev, path, value));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/content/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const json = await res.json();
      if (json.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        setError("Save failed. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    }
    setSaving(false);
  }

  return (
    <div className="px-8 py-8 max-w-3xl">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <button
            onClick={() => router.back()}
            className="mb-2 text-xs text-zinc-400 hover:text-zinc-700 transition-colors"
          >
            ← Pages
          </button>
          <h1 className="text-2xl font-semibold text-zinc-900">{meta.label}</h1>
          <p className="mt-1 text-sm text-zinc-500">Edit the text content for this page.</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={meta.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 transition-colors"
          >
            <ExternalLinkIcon size={14} />
            Preview
          </Link>
          <button
            onClick={load}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 transition-colors disabled:opacity-50"
            title="Reload from server"
          >
            <RefreshIcon size={14} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="flex items-center gap-1.5 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {saving ? (
              <RefreshIcon size={14} className="animate-spin" />
            ) : saved ? (
              <CheckIcon size={14} />
            ) : (
              <SaveIcon size={14} />
            )}
            {saving ? "Saving…" : saved ? "Saved!" : "Save Changes"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {saved && (
        <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 flex items-center gap-2">
          <CheckIcon size={14} />
          Changes saved successfully! The page has been updated.
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <RefreshIcon size={24} className="animate-spin text-zinc-400" />
            <p className="text-sm text-zinc-400">Loading content…</p>
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          {fields.map((field, idx) => {
            if (field.type === "section") {
              return (
                <div key={idx} className={`${idx > 0 ? "pt-8" : ""}`}>
                  <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400 border-b border-zinc-100 pb-2">
                    {field.label}
                  </h3>
                </div>
              );
            }

            if (field.type === "stats") {
              const val = deepGet(content, field.path);
              return (
                <div key={idx} className="mb-5">
                  <label className="mb-1.5 block text-sm font-medium text-zinc-700">{field.label}</label>
                  <StatsEditor
                    value={(val as { label: string; value: string }[]) ?? []}
                    onChange={(v) => handleChange(field.path, v)}
                  />
                </div>
              );
            }

            if (field.type === "image") {
              const val = String(deepGet(content, field.path) ?? "");
              return (
                <div key={idx} className="mb-5">
                  <label className="mb-1.5 block text-sm font-medium text-zinc-700">{field.label}</label>
                  {field.hint && <p className="mb-2 text-xs text-zinc-400">{field.hint}</p>}
                  <ImageUpload
                    value={val}
                    onChange={(v) => handleChange(field.path, v)}
                    folder="pages"
                  />
                </div>
              );
            }

            if (field.type === "video") {
              const val = String(deepGet(content, field.path) ?? "");
              return (
                <div key={idx} className="mb-5">
                  <label className="mb-1.5 block text-sm font-medium text-zinc-700">{field.label}</label>
                  {field.hint && <p className="mb-2 text-xs text-zinc-400">{field.hint}</p>}
                  <VideoUpload
                    value={val}
                    onChange={(v) => handleChange(field.path, v)}
                    folder="pages"
                  />
                </div>
              );
            }

            if (field.type === "steps") {
              const val = deepGet(content, field.path);
              return (
                <div key={idx} className="mb-5">
                  <label className="mb-1.5 block text-sm font-medium text-zinc-700">{field.label}</label>
                  <StepsEditor
                    value={(val as Step[]) ?? []}
                    onChange={(v) => handleChange(field.path, v)}
                  />
                </div>
              );
            }

            if (field.type === "reviews") {
              const val = deepGet(content, field.path);
              return (
                <div key={idx} className="mb-5">
                  <label className="mb-1.5 block text-sm font-medium text-zinc-700">{field.label}</label>
                  <ReviewsEditor
                    value={(val as Review[]) ?? []}
                    onChange={(v) => handleChange(field.path, v)}
                  />
                </div>
              );
            }

            if (field.type === "array") {
              const val = deepGet(content, field.path);
              return (
                <div key={idx} className="mb-5">
                  <label className="mb-1.5 block text-sm font-medium text-zinc-700">{field.label}</label>
                  {field.hint && <p className="mb-2 text-xs text-zinc-400">{field.hint}</p>}
                  <ArrayEditor
                    value={(val as string[]) ?? []}
                    onChange={(v) => handleChange(field.path, v)}
                    fieldLabel={field.fieldLabel}
                  />
                </div>
              );
            }

            if (field.type === "cards") {
              const val = deepGet(content, field.path);
              return (
                <div key={idx} className="mb-5">
                  <label className="mb-1.5 block text-sm font-medium text-zinc-700">{field.label}</label>
                  <CardsEditor
                    value={(val as ServiceCard[]) ?? []}
                    onChange={(v) => handleChange(field.path, v)}
                  />
                </div>
              );
            }

            if (field.type === "testimonials") {
              const val = deepGet(content, field.path);
              return (
                <div key={idx} className="mb-5">
                  <label className="mb-1.5 block text-sm font-medium text-zinc-700">{field.label}</label>
                  <TestimonialsEditor
                    value={(val as TestimonialCard[]) ?? []}
                    onChange={(v) => handleChange(field.path, v)}
                  />
                </div>
              );
            }

            const val = String(deepGet(content, field.path) ?? "");

            return (
              <div key={idx} className="mb-5">
                <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                  {field.label}
                </label>
                {field.hint && <p className="mb-1 text-xs text-zinc-400">{field.hint}</p>}
                {field.type === "textarea" ? (
                  <textarea
                    rows={field.rows ?? 4}
                    value={val}
                    onChange={(e) => handleChange(field.path, e.target.value)}
                    className="block w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 shadow-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100 resize-y"
                  />
                ) : (
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => handleChange(field.path, e.target.value)}
                    className="block w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 shadow-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom save bar */}
      {!loading && (
        <div className="mt-10 flex items-center justify-between border-t border-zinc-100 pt-6">
          <p className="text-xs text-zinc-400">
            Changes are saved to the server and applied immediately.
          </p>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 rounded-md bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {saving ? <RefreshIcon size={14} className="animate-spin" /> : <SaveIcon size={14} />}
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      )}
    </div>
  );
}
