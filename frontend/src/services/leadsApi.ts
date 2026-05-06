import axios from "axios";
import type { ApiResponse, PaginatedLeads, Lead, BulkResult, ScrapeResult, ExtractEmailsResult } from "../types";

const api = axios.create({ baseURL: "/api" });

export interface LeadFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
}

export const leadsApi = {
  getAll: (filters: LeadFilters = {}) =>
    api.get<ApiResponse<PaginatedLeads>>("/leads", { params: filters }).then((r) => r.data),

  getById: (id: string) =>
    api.get<ApiResponse<Lead>>(`/leads/${id}`).then((r) => r.data),

  create: (data: Omit<Lead, "_id" | "createdAt">) =>
    api.post<ApiResponse<Lead>>("/leads", data).then((r) => r.data),

  bulkJson: (records: unknown[]) =>
    api.post<ApiResponse<BulkResult>>("/leads/bulk", records).then((r) => r.data),

  bulkCsv: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post<ApiResponse<BulkResult>>("/leads/bulk", form).then((r) => r.data);
  },

  delete: (id: string) =>
    api.delete<ApiResponse>(`/leads/${id}`).then((r) => r.data),

  scrape: (businessType: string, location: string, limit?: number) =>
    api.post<ApiResponse<ScrapeResult>>("/leads/scrape", { businessType, location, limit }).then((r) => r.data),

  extractEmails: () =>
    api.post<ApiResponse<ExtractEmailsResult>>("/leads/extract-emails").then((r) => r.data),
};
