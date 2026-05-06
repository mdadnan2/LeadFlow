import { Request, Response, NextFunction } from "express";
import { processEmailExtraction } from "../services/emailExtractor.service";

export const extractEmails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await processEmailExtraction();
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};
