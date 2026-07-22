import { getDb } from "./mongodb";
import { DEFAULT_SETTINGS, type SiteSettings } from "./site-settings-defaults";

export type { SiteSettings };

const SETTINGS_ID = "site";

async function col() {
  const db = await getDb();
  return db.collection("site_settings");
}

function deepMerge<T>(defaults: T, saved: unknown): T {
  if (
    typeof defaults === "object" && defaults !== null && !Array.isArray(defaults) &&
    typeof saved === "object" && saved !== null && !Array.isArray(saved)
  ) {
    const out: Record<string, unknown> = { ...(defaults as Record<string, unknown>) };
    for (const key of Object.keys(saved as Record<string, unknown>)) {
      out[key] = deepMerge(
        (defaults as Record<string, unknown>)[key],
        (saved as Record<string, unknown>)[key],
      );
    }
    return out as T;
  }
  return saved !== undefined ? (saved as T) : defaults;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const c = await col();
    const doc = await c.findOne({ _id: SETTINGS_ID } as never, { projection: { _id: 0 } });
    if (!doc) {
      c.insertOne({ _id: SETTINGS_ID, ...DEFAULT_SETTINGS } as never).catch(() => {});
      return DEFAULT_SETTINGS;
    }
    return deepMerge(DEFAULT_SETTINGS, doc);
  } catch (err) {
    console.error("[site-settings] MongoDB unavailable, using defaults:", err);
    return DEFAULT_SETTINGS;
  }
}

export async function setSiteSettings(settings: SiteSettings): Promise<void> {
  const c = await col();
  await c.updateOne(
    { _id: SETTINGS_ID } as never,
    { $set: { _id: SETTINGS_ID, ...settings } as never },
    { upsert: true },
  );
}
