// One-time migration: converts the 22 hardcoded city seeds that used to live in
// src/lib/location-page-data.ts into real, admin-editable documents in the
// MongoDB `locations` collection (the same store src/lib/location-store.ts reads).
//
// Safe to re-run: it upserts by slug, so running it twice won't create duplicates.
// It never overwrites a location an admin has already edited (see SKIP note below).
//
// Usage:  node scripts/migrate-locations.mjs

import { MongoClient } from "mongodb";
import process from "node:process";

try {
  process.loadEnvFile(new URL("../.env.local", import.meta.url));
} catch {
  // .env.local not found / already loaded — fall through and rely on the real env.
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set (checked .env.local and process env). Aborting.");
  process.exit(1);
}

// ── Seed data, ported as-is from src/lib/location-page-data.ts ─────────────────
const seeds = [
  { slug: "toronto", city: "Toronto", population: 2794356, immigrants: 1286145, recentImmigrants: 198045 },
  { slug: "ottawa", city: "Ottawa", population: 1017449, immigrants: 259215, recentImmigrants: 44395 },
  { slug: "mississauga", city: "Mississauga", population: 717961, immigrants: 382470, recentImmigrants: 51515 },
  { slug: "brampton", city: "Brampton", population: 656480, immigrants: 343500, recentImmigrants: 64500 },
  { slug: "vaughan", city: "Vaughan", population: 323103, immigrants: 154235, recentImmigrants: 17150 },
  { slug: "richmond-hill", city: "Richmond Hill", population: 202022, immigrants: 118050, recentImmigrants: 18750 },
  { slug: "markham", city: "Markham", population: 338503, immigrants: 198350, recentImmigrants: 27900 },
  { slug: "barrie", city: "Barrie", population: 147829, immigrants: 18490, recentImmigrants: 2740 },
  { slug: "hamilton", city: "Hamilton", population: 569353, immigrants: 151760, recentImmigrants: 19270 },
  { slug: "oakville", city: "Oakville", population: 213759, immigrants: 78850, recentImmigrants: 11950 },
  { slug: "burlington", city: "Burlington", population: 186948, immigrants: 46235, recentImmigrants: 5550 },
  { slug: "guelph", city: "Guelph", population: 143740, immigrants: 30670, recentImmigrants: 4890 },
  { slug: "kitchener", city: "Kitchener", population: 256885, immigrants: 70450, recentImmigrants: 16020 },
  { slug: "cambridge", city: "Cambridge", population: 138479, immigrants: 37820, recentImmigrants: 6425 },
  { slug: "london", city: "London", population: 422324, immigrants: 96620, recentImmigrants: 20655 },
  { slug: "scarborough", city: "Scarborough", regionLabel: "Scarborough, Toronto", population: 629941, immigrants: 360000, recentImmigrants: 49750 },
  { slug: "etobicoke", city: "Etobicoke", regionLabel: "Etobicoke, Toronto", population: 365143, immigrants: 190000, recentImmigrants: 23800 },
  { slug: "pickering", city: "Pickering", population: 99186, immigrants: 40750, recentImmigrants: 6400 },
  { slug: "ajax", city: "Ajax", population: 126666, immigrants: 54050, recentImmigrants: 9650 },
  { slug: "whitby", city: "Whitby", population: 138501, immigrants: 40210, recentImmigrants: 6550 },
  { slug: "oshawa", city: "Oshawa", population: 175383, immigrants: 30380, recentImmigrants: 5200 },
  { slug: "kingston", city: "Kingston", population: 132485, immigrants: 18670, recentImmigrants: 2825 },
  { slug: "st-catherines", city: "St. Catharines", population: 136803, immigrants: 27240, recentImmigrants: 3600 },
  { slug: "windsor", city: "Windsor", population: 229660, immigrants: 74020, recentImmigrants: 14350 },
];

function fmt(n) {
  return new Intl.NumberFormat("en-CA").format(n);
}

// Same copywriting shape as the old LocationCityPage.getBody(), so the migrated
// pages read the way the current live pages already do.
function buildIntroHtml(seed) {
  const region = seed.regionLabel ?? `${seed.city}, Ontario`;
  const share = Math.round((seed.immigrants / seed.population) * 100);
  const paragraphs = [
    `${seed.city} is an important Ontario destination for newcomers, families, international students, workers, and businesses planning their next step in Canada. The local population of ${fmt(seed.population)} includes an estimated ${fmt(seed.immigrants)} immigrants, giving ${region} an immigrant share of about ${share}%.`,
    `ZF Canada supports clients in ${seed.city} with practical, reliable immigration guidance for permanent residence, temporary residence, family sponsorship, study permits, work permits, visitor visas, inadmissibility concerns, and refused applications. Our team helps clients understand eligibility, prepare documentation, and avoid mistakes that can delay or weaken an application.`,
    `Whether you are already living in ${seed.city}, moving from another Ontario community, or applying from outside Canada, our consultants can help map the right pathway and next steps for your situation. We focus on clear advice, transparent communication, and complete application preparation from start to finish.`,
  ];
  return paragraphs.map((p) => `<p>${p}</p>`).join("\n");
}

function calcSeoScore(loc) {
  let score = 100;
  if (!loc.seo.metaTitle) score -= 20;
  if (!loc.seo.metaDescription) score -= 20;
  if (!loc.seo.ogImage) score -= 15;
  if (!loc.introBody || loc.introBody.replace(/<[^>]*>/g, "").trim().length < 200) score -= 15;
  return Math.max(0, score);
}

async function main() {
  const client = new MongoClient(uri, { family: 4 });
  await client.connect();
  const db  = client.db();
  const col = db.collection("locations");

  let created = 0, skipped = 0;
  const now = new Date().toISOString();

  for (const seed of seeds) {
    const existing = await col.findOne({ slug: seed.slug });
    if (existing) {
      // Don't clobber anything an admin may have already edited via the CMS.
      skipped++;
      continue;
    }

    const region = seed.regionLabel ?? `${seed.city}, Ontario`;
    const introBody = buildIntroHtml(seed);

    const doc = {
      id:            "loc-" + Math.random().toString(36).slice(2, 10),
      slug:          seed.slug,
      city:          seed.city,
      regionLabel:   region,
      status:        "published",
      heroHeading:   `Immigration Consultants Serving ${seed.city}`,
      introBody,
      mapQuery:      `${region}, Canada`,
      faqHeading:    "Frequently Asked Questions",
      faqs:          [],
      relatedServiceSlugs: [],
      seo: {
        metaTitle:       `Immigration Consultants Serving ${seed.city} - ZF Canada`,
        metaDescription: `ZF Canada provides immigration consulting services for clients in ${seed.city}, Ontario, including permanent residence, temporary residence, sponsorship, study permits, work permits, and more.`,
        canonicalUrl:    `https://zfcanada.com/${seed.slug}`,
        keywords:        [],
        ogTitle:         "",
        ogDescription:   "",
        ogImage:         null,
        noindex:         false,
        nofollow:        false,
      },
      createdAt:   now,
      updatedAt:   now,
      publishedAt: now,
    };
    doc.seoScore = calcSeoScore(doc);

    await col.insertOne(doc);
    created++;
    console.log(`  + ${seed.slug}`);
  }

  console.log(`\nDone. Created ${created}, skipped ${skipped} (already existed).`);
  await client.close();
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
