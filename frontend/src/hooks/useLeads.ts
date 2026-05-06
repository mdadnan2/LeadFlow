import { useState, useEffect, useCallback } from "react";
import { leadsApi } from "../services/leadsApi";
import type { LeadFilters } from "../services/leadsApi";
import type { PaginatedLeads } from "../types";

export const useLeads = (initialFilters: LeadFilters = {}) => {
  const [filters, setFilters] = useState<LeadFilters>({ page: 1, limit: 20, ...initialFilters });
  const [data, setData] = useState<PaginatedLeads | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await leadsApi.getAll(filters);
      if (res.success && res.data) setData(res.data);
    } catch (e: any) {
      setError(e.response?.data?.message || "Failed to fetch leads");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, error, filters, setFilters, refetch: fetch };
};
