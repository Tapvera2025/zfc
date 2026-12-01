import { readFileSync } from "fs";
import { MongoClient } from "mongodb";

const envText = readFileSync(new URL("../.env", import.meta.url), "utf8");
const line = envText.split("\n").find((l) => l.startsWith("MONGODB_URI="));
const uri = line.slice("MONGODB_URI=".length).trim().replace(/^["']|["']$/g, "");

const NEW_BODY = [
  "ZF Canada is a trusted Canada Visa Consultant guiding individuals, families, and businesses through the Canadian immigration process. Since 1992, we have provided expert advice and personal assistance to clients around the world.",
  "ZF Canada is represented by lawyers licensed by the Law Society of Ontario, alongside a team of professionals who provide reliable advice and tailored immigration strategies.",
  "With decades of experience, the ZF Canada team is known for honest guidance, careful preparation, and responsive service. We stay up to date on Canadian immigration laws to help clients move forward accurately and efficiently.",
  "Integrity, transparency, and client-first service are central to our work. For refused or complicated applications, our team can evaluate your situation, explain your options, and guide you toward the best path for reaching your immigration goals in Canada.",
].join("\n\n");

const client = new MongoClient(uri);
await client.connect();
const db = client.db();
const col = db.collection("page_content");

const existing = await col.findOne({ slug: "about" });
console.log("BEFORE:", existing?.content?.intro?.body?.slice(0, 200));

const res = await col.updateOne(
  { slug: "about" },
  { $set: { "content.intro.body": NEW_BODY } },
  { upsert: true }
);
console.log("Update result:", res.matchedCount, res.modifiedCount, res.upsertedId);

const after = await col.findOne({ slug: "about" });
console.log("AFTER:", after?.content?.intro?.body?.slice(0, 300));

await client.close();
