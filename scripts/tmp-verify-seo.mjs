import { scoreBlogPost } from "../src/lib/seo-score.ts";

const blank = scoreBlogPost({
  title: "", slug: "", author: "", excerpt: "", contentHtml: "",
  featuredImage: null, featuredImageAlt: "", category: "", tags: [],
  status: "draft", focusKeyword: "", secondaryKeywords: [],
  seo: { metaTitle: "", metaDescription: "", canonicalUrl: "", ogTitle: "", ogDescription: "", ogImage: null, noindex: false, nofollow: false },
  siteUrl: "https://www.zfcanada.com", otherPosts: [], coreWebVitals: null,
});

console.log("BLANK POST (matches the screenshot) — overall:", blank.overall);
for (const c of blank.categories) {
  console.log(`  ${c.label}: ${c.score}  (${c.checks.length} check(s): ${c.checks.map(x=>x.score).join(",")})`);
}
