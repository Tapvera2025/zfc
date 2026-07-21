import { readFileSync } from "fs";
import { MongoClient } from "mongodb";

const envText = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const line = envText.split("\n").find((l) => l.startsWith("MONGODB_URI="));
const uri = line.slice("MONGODB_URI=".length).trim().replace(/^["']|["']$/g, "");

const p  = (text) => `<p>${text}</p>`;
const h2 = (text) => `<h2><strong>${text}</strong></h2>`;
const ul = (items) => `<ul>${items.map((i) => `<li><p>${i}</p></li>`).join("")}</ul>`;

const city = "Ontario";
const heroHeading = "Immigration Consultant Ontario";

const introBody = [
  p("Looking for a reliable Immigration Consultant in Ontario? ZF Canada Immigration Consultants offers professional Canadian immigration services for individuals, families, international students, skilled professionals, and business owners across Toronto, Ottawa, Mississauga, Brampton, Markham, Vaughan, Richmond Hill, Oakville, Burlington, Hamilton, Milton, Ajax, Pickering, Whitby, Oshawa, Scarborough, North York, Etobicoke, York, Kitchener, Waterloo, Cambridge, Guelph, London, Windsor, Kingston, Barrie, Peterborough, Belleville, St. Catharines, Niagara Falls, Welland, Brantford, Sault Ste. Marie, Thunder Bay, Sudbury, Orillia, Chatham, Woodstock, Cornwall, Timmins, and Newmarket. Led by licensed RCIC-IRB Sufian Ahmed, our experienced team has been helping clients achieve their Canadian immigration goals since 1992 through honest advice, personalized support, and trusted immigration solutions."),
  p("Whether you are applying for permanent residency, a study permit, a work permit, family sponsorship, Canadian citizenship, or need assistance with a refused application, we are committed to guiding clients across Toronto, Ottawa, Mississauga, Brampton, Markham, Vaughan, Richmond Hill, Oakville, Burlington, Hamilton, Milton, Ajax, Pickering, Whitby, Oshawa, Scarborough, North York, Etobicoke, York, Kitchener, Waterloo, Cambridge, Guelph, London, Windsor, Kingston, Barrie, Peterborough, Belleville, St. Catharines, Niagara Falls, Welland, Brantford, Sault Ste. Marie, Thunder Bay, Sudbury, Orillia, Chatham, Woodstock, Cornwall, Timmins, and Newmarket through every stage of their Canadian immigration journey. Wherever you are located in Ontario, our experienced immigration consultants provide personalized advice, dependable representation, and professional support to help you achieve your immigration goals with confidence."),
  h2("Trusted Immigration Consultant in Ontario &amp; Major Cities"),
  p("Ontario is Canada&rsquo;s most populous province, known for its strong economy, world-class healthcare and education systems, and diverse employment opportunities. It continues to attract newcomers seeking to build a successful future in Canada. With multiple immigration programs available, choosing the right pathway can be complex without experienced guidance."),
  p("Our immigration consultants take the time to understand your personal circumstances, qualifications, and immigration objectives before recommending the most appropriate immigration pathway. We provide clear advice, assist with preparing accurate documentation, and support you throughout the entire application process. From your initial consultation to your final submission, our goal is to make your immigration experience straightforward, transparent, and stress-free."),
  h2("Why Choose ZF Canada?"),
  p("Choosing the right immigration consultant can make a significant difference in your application. Clients across Ontario trust ZF Canada because we offer:"),
  ul([
    "Licensed RCIC-IRB immigration representation",
    "Serving clients since 1992",
    "Personalized immigration strategies",
    "Transparent communication throughout your case",
    "Assistance with straightforward and complex immigration matters",
    "Support for applicants inside and outside Canada",
    "Professional guidance from consultation to final application submission",
  ]),
  p("Our goal is to make your immigration journey as smooth and stress-free as possible."),
  h2("Book Your Immigration Consultation Today"),
  p("Whether you are ready to begin your Canadian immigration journey or require assistance with an existing application, ZF Canada Immigration Consultants is here to support you. Our dedicated team provides professional advice and personalized immigration solutions tailored to your unique circumstances and long-term goals. Contact us today to discuss your immigration plans, and let us guide you through every step of the process toward studying, working, living, or making Canada your permanent home."),
].join("");

const withSuffix = `${heroHeading} - ZF Canada`;
const metaTitle = withSuffix.length <= 60 ? withSuffix : heroHeading;
let metaDescription = "Licensed RCIC-IRB immigration consultants serving Ontario since 1992. Trusted help with PR, work permits, study permits & sponsorship across the province.";
if (metaDescription.length > 160) {
  const cut = metaDescription.slice(0, 157);
  metaDescription = `${cut.slice(0, cut.lastIndexOf(" "))}...`;
}

const seo = {
  metaTitle, metaDescription, canonicalUrl: "", keywords: [],
  ogTitle: "", ogDescription: "", ogImage: null, noindex: false, nofollow: false,
};

let seoScore = 100;
if (!seo.metaTitle) seoScore -= 20;
if (!seo.metaDescription) seoScore -= 20;
if (!seo.ogImage) seoScore -= 15;
if (!introBody || introBody.replace(/<[^>]*>/g, "").trim().length < 200) seoScore -= 15;
if (seo.metaTitle.length > 60) seoScore -= 5;
if (seo.metaDescription.length > 160) seoScore -= 5;
seoScore = Math.max(0, seoScore);

const now = new Date().toISOString();
const doc = {
  id: "loc-" + Math.random().toString(36).slice(2, 10),
  slug: "ontario",
  city,
  regionLabel: "Ontario, Canada",
  status: "published",
  heroHeading,
  introBody,
  mapQuery: "Ontario, Canada",
  faqHeading: "Frequently Asked Questions",
  faqs: [],
  relatedServiceSlugs: ["sponsorship", "permanent-residency", "temporary-residence", "refused-applications"],
  seoScore,
  seo,
  createdAt: now,
  updatedAt: now,
  publishedAt: now,
};

const client = new MongoClient(uri);
await client.connect();
const col = client.db().collection("locations");

const existing = await col.findOne({ slug: "ontario" });
if (existing) {
  console.log("SKIP: an 'ontario' location already exists.");
} else {
  await col.insertOne(doc);
  console.log(`INSERT: ${doc.city} -> /${doc.slug}  [metaTitle ${seo.metaTitle.length}ch, metaDescription ${seo.metaDescription.length}ch, seoScore ${doc.seoScore}]`);
}

const all = await col.find({}, { projection: { _id: 0, city: 1, slug: 1 } }).sort({ city: 1 }).toArray();
console.log(`\nTotal locations (${all.length}):`);
console.log(all.map((r) => `${r.city} -> /${r.slug}`).join("\n"));

await client.close();
