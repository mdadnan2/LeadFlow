import puppeteer from "puppeteer";
import { Lead } from "../models/Lead";

const EMAIL_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

export const extractEmailFromWebsite = async (url: string): Promise<string | null> => {
  const browser = await puppeteer.launch({ headless: true });

  try {
    const page = await browser.newPage();

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 10000 });
    const emails = (await page.content()).match(EMAIL_REGEX);
    if (emails?.length) return emails[0].toLowerCase();

    for (const path of ["/contact", "/contact-us", "/about"]) {
      try {
        await page.goto(`${url}${path}`, { waitUntil: "domcontentloaded", timeout: 10000 });
        const subEmails = (await page.content()).match(EMAIL_REGEX);
        if (subEmails?.length) return subEmails[0].toLowerCase();
      } catch {
        continue;
      }
    }

    return null;
  } catch {
    return null;
  } finally {
    await browser.close();
  }
};

export const processEmailExtraction = async () => {
  const leads = await Lead.find({
    email: { $in: [null, ""] },
    emailChecked: { $ne: true },
    website: { $exists: true, $ne: null },
  }).limit(10);

  let processed = 0;
  let updated = 0;

  for (const lead of leads) {
    processed++;
    const email = await extractEmailFromWebsite(lead.website!);
    if (email) {
      lead.email = email;
      updated++;
    }
    lead.emailChecked = true;
    await lead.save();
    await new Promise((res) => setTimeout(res, 1500));
  }

  return { processed, updated };
};
