import { readFileSync, writeFileSync } from "fs";
import { MongoClient } from "mongodb";

const envText = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const line = envText.split("\n").find((l) => l.startsWith("MONGODB_URI="));
const uri = line.slice("MONGODB_URI=".length).trim().replace(/^["']|["']$/g, "");

// The 24 Ontario city slugs created before this session's province-level pages.
const ONTARIO_CITY_SLUGS = [
  "ajax", "barrie", "brampton", "burlington", "cambridge", "etobicoke",
  "guelph", "hamilton", "kingston", "kitchener", "london", "markham",
  "mississauga", "oakville", "oshawa", "ottawa", "pickering", "richmond-hill",
  "scarborough", "st-catharines", "toronto", "vaughan", "whitby", "windsor",
];

const client = new MongoClient(uri);
await client.connect();
const db = client.db();
const col = db.collection("locations");

const toDelete = await col.find({ slug: { $in: ONTARIO_CITY_SLUGS } }, { projection: { _id: 0 } }).toArray();
console.log(`Found ${toDelete.length} matching docs to remove.`);

// Safety backup before the hard delete (this collection has no trash/undo).
const backupPath = new URL("../../outputs/ontario-city-locations-backup.json", import.meta.url);
writeFileSync(backupPath, JSON.stringify(toDelete, null, 2));
console.log("Backed up to:", backupPath.pathname);

const result = await col.deleteMany({ slug: { $in: ONTARIO_CITY_SLUGS } });
console.log("Deleted count:", result.deletedCount);

const remaining = await col.find({}, { projection: { _id: 0, city: 1, slug: 1 } }).sort({ city: 1 }).toArray();
console.log(`\nRemaining locations (${remaining.length}):`);
console.log(remaining.map((r) => `${r.city} -> /${r.slug}`).join("\n"));

await client.close();
