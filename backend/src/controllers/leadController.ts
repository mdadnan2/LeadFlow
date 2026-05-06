import { Request, Response, NextFunction } from "express";
import * as leadService from "../services/leadService";
import { createLeadSchema, bulkLeadSchema } from "../validators/leadValidator";
import { parseCSV } from "../utils/csvParser";
import { runApifyScraper, processAndSaveLeads } from "../services/apifyService";

export const createLead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createLeadSchema.parse(req.body);
    const lead = await leadService.createLead(data);
    res.status(201).json({ success: true, message: "Lead created", data: lead });
  } catch (err) {
    next(err);
  }
};

export const bulkCreate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let records: any[] = [];

    if (req.file) {
      records = parseCSV(req.file.buffer);
    } else if (Array.isArray(req.body)) {
      records = req.body;
    } else {
      return res.status(400).json({ success: false, message: "Provide JSON array or CSV file" });
    }

    const parsed = bulkLeadSchema.safeParse(records);
    const data = parsed.success ? parsed.data : records;

    const result = await leadService.bulkCreateLeads(data);
    res.json({ success: true, message: "Bulk upload complete", data: result });
  } catch (err) {
    next(err);
  }
};

export const getLeads = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string | undefined;
    const category = req.query.category as string | undefined;
    const result = await leadService.getLeads(page, limit, search, category);
    res.json({ success: true, message: "Leads fetched", data: result });
  } catch (err) {
    next(err);
  }
};

export const getLeadById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lead = await leadService.getLeadById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found" });
    res.json({ success: true, message: "Lead fetched", data: lead });
  } catch (err) {
    next(err);
  }
};

export const deleteLead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lead = await leadService.deleteLead(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found" });
    res.json({ success: true, message: "Lead deleted" });
  } catch (err) {
    next(err);
  }
};

export const scrapeLeads = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { businessType, location, limit } = req.body;
    if (!businessType || !location)
      return res.status(400).json({ success: false, message: "businessType and location are required" });

    const safeLimit = Math.min(limit || 50, 100);
    const finalQuery = `${businessType} in ${location}`;

    const results = await runApifyScraper(finalQuery, safeLimit);
    const data = await processAndSaveLeads(results, businessType, location);

    if (data.valid < 3)
      return res.status(422).json({ success: false, message: "No valid results found for this location", data });

    res.json({ success: true, data });
  } catch (err) {
    console.error("[scrapeLeads] Error:", err);
    next(err);
  }
};
