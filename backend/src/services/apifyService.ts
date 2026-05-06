import axios from "axios";
import { Lead } from "../models/Lead";
import { normalizePhone } from "../utils/phoneFormatter";

const APIFY_TOKEN = process.env.APIFY_API_TOKEN;
const ACTOR_ID = "compass~crawler-google-places";

export const runApifyScraper = async (query: string, limit: number): Promise<any[]> => {
  const response = await axios.post(
    `https://api.apify.com/v2/acts/${ACTOR_ID}/run-sync-get-dataset-items?token=${APIFY_TOKEN}&clean=true`,
    { searchStringsArray: [query], maxCrawledPlacesPerSearch: limit, language: "en" },
    { timeout: 120_000 }
  );
  return response.data as any[];
};

import { normalizeWebsite } from "../utils/normalizeWebsite";

const cleanName = (name: string, location: string): string => {
  let cleaned = name.split("|")[0];
  cleaned = cleaned.replace(new RegExp(`[–-]\\s*${location}.*`, "i"), "");
  return cleaned.trim();
};

interface ScrapeResult {
  query: string;
  fetched: number;
  valid: number;
  inserted: number;
  skipped: number;
}

export const processAndSaveLeads = async (
  results: any[],
  businessType: string,
  location: string
): Promise<ScrapeResult> => {
  const query = `${businessType} in ${location}`;
  const fetched = results.length;
  const locationLower = location.toLowerCase();
  console.log(`[Apify] Query: "${query}" | Fetched: ${fetched}`);

  // 1. Location filter
  const locationFiltered = results.filter((item) => {
    const address = (item.address || "").toLowerCase();
    const title = (item.title || item.name || "").toLowerCase();
    return address.includes(locationLower) || title.includes(locationLower);
  });
  console.log(`[Apify] After location filter: ${locationFiltered.length}`);

  if (locationFiltered.length < 3) {
    return { query, fetched, valid: 0, inserted: 0, skipped: fetched };
  }

  // 2. Clean & normalize — deduplicate within batch by phone+website key
  type CleanLead = {
    name: string;
    phone: string;
    email?: string;
    website?: string;
    category: string;
    location: string;
    source: string;
  };

  const seenKeys = new Set<string>();
  const cleaned: CleanLead[] = [];

  for (const item of locationFiltered) {
    const raw: string = item.phone || item.phoneUnformatted || "";
    const phone = normalizePhone(raw);
    if (!phone) continue;

    const website = normalizeWebsite(item.website);
    const key = `${phone}_${website ?? ""}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    cleaned.push({
      name: cleanName(item.title || item.name || "N/A", location),
      phone,
      email: item.email ? item.email.trim().toLowerCase() : undefined,
      website,
      category: businessType.trim() || "Unknown",
      location: location.trim(),
      source: "apify",
    });
  }

  const valid = cleaned.length;
  console.log(`[Apify] After cleaning: ${valid}`);

  // 3. Single DB query for existing phones & websites
  const phones = cleaned.map((l) => l.phone);
  const websites = cleaned.map((l) => l.website).filter(Boolean) as string[];

  const existing = await Lead.find(
    { $or: [{ phone: { $in: phones } }, ...(websites.length ? [{ website: { $in: websites } }] : [])] },
    "phone website"
  ).lean();

  const existingPhones = new Set(existing.map((l) => l.phone));
  const existingWebsites = new Set(existing.map((l) => l.website).filter(Boolean));

  // 4. Filter duplicates
  const toInsert = cleaned.filter(
    (l) => !existingPhones.has(l.phone) && !(l.website && existingWebsites.has(l.website))
  );

  const skipped = fetched - toInsert.length;

  // 5. Bulk insert
  let inserted = 0;
  if (toInsert.length > 0) {
    const insertResult = await Lead.insertMany(toInsert, { ordered: false }).catch((err) => {
      if (err.writeErrors) {
        console.warn(`[Apify] insertMany partial errors: ${err.writeErrors.length}`);
        return err.insertedDocs ?? [];
      }
      throw err;
    });
    inserted = Array.isArray(insertResult) ? insertResult.length : 0;
  }

  console.log(`[Apify] Inserted: ${inserted} | Skipped: ${skipped}`);
  return { query, fetched, valid, inserted, skipped };
};
