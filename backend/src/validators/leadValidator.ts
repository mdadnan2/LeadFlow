import { z } from "zod";

export const createLeadSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(7, "Phone is required").regex(/^[\d\s\+\-\(\)]+$/, "Invalid phone format"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
  category: z.string().min(1, "Category is required"),
  location: z.string().optional(),
  source: z.string().optional(),
});

export const bulkLeadSchema = z.array(
  z.object({
    name: z.string().min(1),
    phone: z.string().min(7),
    email: z.string().email().optional().or(z.literal("")),
    website: z.string().optional(),
    category: z.string().min(1),
    location: z.string().optional(),
    source: z.string().optional(),
  })
);

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type BulkLeadInput = z.infer<typeof bulkLeadSchema>;
