import { Lead, ILead } from "../models/Lead";
import { normalizePhone } from "../utils/phoneFormatter";
import { extractEmail } from "../utils/emailExtractor";
import { normalizeWebsite } from "../utils/normalizeWebsite";
import { CreateLeadInput } from "../validators/leadValidator";

export interface BulkResult {
  inserted: number;
  skipped: number;
  errors: string[];
}

const normalizeLead = (data: Partial<CreateLeadInput>) => {
  const phone = normalizePhone(data.phone || "") ?? (data.phone || "");
  const website = normalizeWebsite(data.website);
  const email = data.email || (data.name ? extractEmail(data.name) : undefined);
  return { ...data, phone, website, email: email || undefined };
};

export const createLead = async (data: CreateLeadInput): Promise<ILead> => {
  const normalized = normalizeLead(data);
  const existing = await Lead.findOne({
    $or: [
      { phone: normalized.phone },
      ...(normalized.website ? [{ website: normalized.website }] : []),
    ],
  });
  if (existing) throw new Error("Lead with this phone or website already exists");
  return Lead.create(normalized);
};

export const bulkCreateLeads = async (
  records: Partial<CreateLeadInput>[]
): Promise<BulkResult> => {
  let skipped = 0;
  const errors: string[] = [];

  // Normalize all records and filter invalid ones
  const normalized: ReturnType<typeof normalizeLead>[] = [];
  for (const record of records) {
    if (!record.name || !record.phone || !record.category) {
      errors.push(`Skipped invalid record: ${JSON.stringify(record)}`);
      skipped++;
      continue;
    }
    normalized.push(normalizeLead(record));
  }

  // In-memory dedup: website-first, fallback to phone
  const seen = new Set<string>();
  const candidates: typeof normalized = [];
  for (const lead of normalized) {
    const dedupKey = lead.website ? lead.website : `phone:${lead.phone}`;
    if (seen.has(dedupKey)) { skipped++; continue; }
    seen.add(dedupKey);
    candidates.push(lead);
  }

  if (candidates.length === 0) return { inserted: 0, skipped, errors };

  // Collect normalized values for targeted DB query
  const phones = candidates.map((l) => l.phone).filter(Boolean) as string[];
  const websites = candidates.map((l) => l.website).filter(Boolean) as string[];

  const [existingPhoneDocs, existingWebsiteDocs] = await Promise.all([
    Lead.find({ phone: { $in: phones } }).select("phone").lean(),
    websites.length
      ? Lead.find({ website: { $in: websites } }).select("website").lean()
      : Promise.resolve([]),
  ]);

  const existingPhoneSet = new Set(existingPhoneDocs.map((x) => x.phone));
  const existingWebsiteSet = new Set(existingWebsiteDocs.map((x) => x.website));

  const toInsert = candidates.filter((l) => {
    if (l.website && existingWebsiteSet.has(l.website)) { skipped++; return false; }
    if (existingPhoneSet.has(l.phone)) { skipped++; return false; }
    return true;
  });

  let inserted = 0;
  if (toInsert.length > 0) {
    const result = await Lead.insertMany(toInsert, { ordered: false }).catch((err) => {
      if (err.writeErrors) {
        skipped += err.writeErrors.length;
        return { length: toInsert.length - err.writeErrors.length };
      }
      throw err;
    });
    inserted = Array.isArray(result) ? result.length : (result as any).length ?? 0;
  }

  return { inserted, skipped, errors };
};

export const getLeads = async (
  page: number,
  limit: number,
  search?: string,
  category?: string
) => {
  const query: Record<string, any> = {};
  if (category) query.category = category;
  if (search) {
    const regex = new RegExp(search, "i");
    query.$or = [{ name: regex }, { category: regex }, { location: regex }];
  }
  const [leads, total] = await Promise.all([
    Lead.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 })
      .lean(),
    Lead.countDocuments(query),
  ]);
  return { leads, total, page, limit, pages: Math.ceil(total / limit) };
};

export const getLeadById = async (id: string) => Lead.findById(id).lean();

export const deleteLead = async (id: string) => Lead.findByIdAndDelete(id);
