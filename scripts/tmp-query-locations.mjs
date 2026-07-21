import { readFileSync } from "fs";
import { MongoClient } from "mongodb";

const envText = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const line = envText.split("\n").find((l) => l.startsWith("MONGODB_URI="));
const uri = line.slice("MONGODB_URI=".length).trim().replace(/^["']|["']$/g, "");

const client = new MongoClient(uri);
await client.connect();
const db = client.db();
const col = db.collection("locations");

const count = await col.countDocuments();
console.log("TOTAL:", count);

const all = await col
  .find({}, { projection: { _id: 0, city: 1, slug: 1, regionLabel: 1, status: 1 } })
  .sort({ city: 1 })
  .toArray();
console.log(JSON.stringify(all, null, 2));

const sample = await col.findOne({}, { projection: { _id: 0 } });
console.log("SAMPLE DOC:", JSON.stringify(sample, null, 2));

await client.close();
