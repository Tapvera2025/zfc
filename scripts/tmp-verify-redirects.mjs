import { readFileSync } from "fs";
const envText = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
for (const line of envText.split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m) process.env[m[1]] = m[2];
}

const { normalizeFromPath, normalizeToPath } = await import("../src/lib/redirect-store.ts");

const fromCases = [
  ["/misrepresentation/", "/misrepresentation"],
  ["/misrepresentation", "/misrepresentation"],
  ["/Misrepresentation/", "/misrepresentation"],
  ["https://zfcanada.com/misrepresentation/", "/misrepresentation"],
  ["https://www.zfcanada.com/misrepresentation", "/misrepresentation"],
  ["misrepresentation", "/misrepresentation"],
  ["/blog/old-post/?utm_source=x", "/blog/old-post"],
  ["/", "/"],
  ["//double//slash/", "/double/slash"],
];

console.log("normalizeFromPath:");
let pass = 0, fail = 0;
for (const [input, expected] of fromCases) {
  const got = normalizeFromPath(input);
  const ok = got === expected;
  ok ? pass++ : fail++;
  console.log(`  ${ok ? "OK  " : "FAIL"} normalizeFromPath(${JSON.stringify(input)}) = ${JSON.stringify(got)} (expected ${JSON.stringify(expected)})`);
}

const toCases = [
  ["/services/refused-applications", "/services/refused-applications"],
  ["services/refused-applications", "/services/refused-applications"],
  ["https://zfcanada.com/services/x", "https://zfcanada.com/services/x"],
  ["/Services/Keep-Case/", "/Services/Keep-Case/"],
];
console.log("\nnormalizeToPath:");
for (const [input, expected] of toCases) {
  const got = normalizeToPath(input);
  const ok = got === expected;
  ok ? pass++ : fail++;
  console.log(`  ${ok ? "OK  " : "FAIL"} normalizeToPath(${JSON.stringify(input)}) = ${JSON.stringify(got)} (expected ${JSON.stringify(expected)})`);
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
