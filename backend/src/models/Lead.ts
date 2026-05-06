import { Schema, model, Document } from "mongoose";

export interface ILead extends Document {
  name: string;
  phone: string;
  email?: string;
  website?: string;
  category: string;
  location?: string;
  source: string;
  emailChecked?: boolean;
  createdAt: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, index: true, trim: true },
    email: { type: String, trim: true },
    website: { type: String, trim: true, sparse: true },
    category: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    source: { type: String, default: "manual" },
    emailChecked: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LeadSchema.index({ name: "text", category: "text", location: "text" });
LeadSchema.index({ website: 1 }, { unique: true, sparse: true });

export const Lead = model<ILead>("Lead", LeadSchema);
