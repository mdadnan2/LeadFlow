export interface Lead {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  website?: string;
  category: string;
  location?: string;
  source: string;
  createdAt: string;
}

export interface PaginatedLeads {
  leads: Lead[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export interface BulkResult {
  inserted: number;
  skipped: number;
  errors: string[];
}

export interface ScrapeResult {
  inserted: number;
  skipped: number;
  valid: number;
}

export interface ExtractEmailsResult {
  processed: number;
  updated: number;
}
