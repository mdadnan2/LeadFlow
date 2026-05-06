import { Router } from "express";
import * as leadController from "../controllers/leadController";
import { extractEmails } from "../controllers/email.controller";
import { upload } from "../middleware/upload";

const router = Router();

router.post("/scrape", leadController.scrapeLeads);
router.post("/", leadController.createLead);
router.post("/bulk", upload.single("file"), leadController.bulkCreate);
router.post("/extract-emails", extractEmails);
router.get("/", leadController.getLeads);
router.get("/:id", leadController.getLeadById);
router.delete("/:id", leadController.deleteLead);

export default router;
