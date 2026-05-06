import { useState, useEffect, useRef } from "react";
import { useLeads } from "../hooks/useLeads";
import LeadTable from "../components/LeadTable";
import Pagination from "../components/Pagination";
import { leadsApi } from "../services/leadsApi";
import { ToastContainer, useToast } from "../components/Toast";
import type { Lead, ScrapeResult } from "../types";

// ─── Helpers ────────────────────────────────────────────────────────────────

function top5(leads: Lead[], key: keyof Lead) {
  const counts: Record<string, number> = {};
  for (const l of leads) {
    const v = (l[key] as string) || "Unknown";
    counts[v] = (counts[v] || 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
}

const CSV_FIELDS = ["name", "phone", "email", "website", "category", "location", "source"] as const;

function buildCsv(leads: Lead[], filename: string) {
  const rows = leads.map((l) =>
    CSV_FIELDS.map((h) => `"${((l as any)[h] ?? "").toString().replace(/"/g, '""')}"`).join(",")
  );
  const csv = [CSV_FIELDS.join(","), ...rows].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

function exportCsv(leads: Lead[]) { buildCsv(leads, "leads.csv"); }

// ─── Sub-components ──────────────────────────────────────────────────────────

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

function SummaryCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-1 shadow-sm">
      <span className={`text-2xl font-bold ${color}`}>{value}</span>
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  );
}

function BreakdownBar({ label, count, max }: { label: string; count: number; max: number }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-32 truncate text-gray-700">{label}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(count / max) * 100}%` }} />
      </div>
      <span className="text-gray-500 w-6 text-right">{count}</span>
    </div>
  );
}

// ─── Scrape Modal ────────────────────────────────────────────────────────────

interface ScrapeModalProps {
  onClose: () => void;
  onSuccess: (result: ScrapeResult, businessType: string, location: string) => void;
  onError: (msg: string) => void;
}

function ScrapeModal({ onClose, onSuccess, onError }: ScrapeModalProps) {
  const [businessType, setBusinessType] = useState("");
  const [location, setLocation] = useState("");
  const [limit, setLimit] = useState(50);
  const [loading, setLoading] = useState(false);

  const handleScrape = async () => {
    setLoading(true);
    try {
      const res = await leadsApi.scrape(businessType, location, limit);
      if (res.data) { onSuccess(res.data, businessType, location); onClose(); }
    } catch (err: any) {
      onError(err.response?.data?.message || "Scraping failed");
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-800">Scrape Leads</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none">✕</button>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Business Type <span className="text-red-500">*</span>
          </label>
          <input
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            placeholder="e.g. Restaurant"
            disabled={loading}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location <span className="text-red-500">*</span>
          </label>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Mumbai"
            disabled={loading}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Limit (max 100)</label>
          <input
            type="number"
            min={1}
            max={100}
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            disabled={loading}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
          />
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-sm text-blue-600">
            <Spinner /> Processing... this may take a moment.
          </div>
        )}

        <div className="flex gap-3 pt-1">
          <button
            onClick={handleScrape}
            disabled={loading || !businessType.trim() || !location.trim()}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <><Spinner /> Scraping...</> : "Start Scrape"}
          </button>
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Delete Confirm Modal ────────────────────────────────────────────────────

interface ConfirmModalProps {
  title: string;
  description?: string;
  confirmLabel?: string;
  confirmClass?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmModal({ title, description, confirmLabel = "Confirm", confirmClass = "bg-blue-600 hover:bg-blue-700", onConfirm, onCancel }: ConfirmModalProps) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-xs shadow-xl space-y-4">
        <p className="text-sm font-medium text-gray-800">{title}</p>
        {description && <p className="text-xs text-gray-500">{description}</p>}
        <div className="flex gap-3">
          <button onClick={onConfirm} className={`flex-1 text-white py-2 rounded-lg text-sm font-medium ${confirmClass}`}>
            {confirmLabel}
          </button>
          <button onClick={onCancel} className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function LeadListPage() {
  const { data, loading, error, filters, setFilters, refetch } = useLeads();
  const { toasts, toast, removeToast } = useToast();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [showScrapeModal, setShowScrapeModal] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [confirmExtract, setConfirmExtract] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [enrichedOnly, setEnrichedOnly] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportingEnriched, setExportingEnriched] = useState(false);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setFilters((f) => ({ ...f, page: 1, search: search || undefined, category: category || undefined }));
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search, category]);

  const handleExtractEmails = async () => {
    setConfirmExtract(false);
    setExtracting(true);
    try {
      const res = await leadsApi.extractEmails();
      if (res.data) {
        toast(`Processed ${res.data.processed} leads, updated ${res.data.updated} emails`, "success");
        refetch();
      }
    } catch (err: any) {
      toast(err.response?.data?.message || "Email extraction failed", "error");
    } finally {
      setExtracting(false);
    }
  };

  const handleExportEnriched = async () => {
    setExportingEnriched(true);
    try {
      const res = await leadsApi.getAll({ ...filters, page: 1, limit: 10000 });
      const enriched = (res.data?.leads ?? []).filter((l) => l.email);
      if (enriched.length === 0) {
        toast("No leads with email to export", "error");
        return;
      }
      buildCsv(enriched, "leads_enriched.csv");
      toast(`Exported ${enriched.length} enriched leads`, "success");
    } catch {
      toast("Export failed", "error");
    } finally {
      setExportingEnriched(false);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await leadsApi.getAll({ ...filters, page: 1, limit: 10000 });
      if (res.data) exportCsv(res.data.leads);
    } catch {
      toast("Export failed", "error");
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await leadsApi.delete(deleteId);
      toast("Lead deleted", "success");
      refetch();
    } catch {
      toast("Failed to delete lead", "error");
    } finally {
      setDeleteId(null);
    }
  };

  const leads = data?.leads ?? [];
  const withPhone = leads.filter((l) => l.phone).length;
  const withEmail = leads.filter((l) => l.email).length;
  const withWebsite = leads.filter((l) => l.website).length;
  const visibleLeads = enrichedOnly ? leads.filter((l) => l.email) : leads;
  const byCategory = top5(leads, "category");
  const byLocation = top5(leads, "location");
  const maxCat = byCategory[0]?.[1] ?? 1;
  const maxLoc = byLocation[0]?.[1] ?? 1;

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {showScrapeModal && (
        <ScrapeModal
          onClose={() => setShowScrapeModal(false)}
          onSuccess={(result, businessType, location) => {
            toast(`${result.inserted} leads inserted, ${result.skipped} skipped`, "success");
            setCategory(businessType);
            setSearch(location);
            setFilters((f) => ({ ...f, page: 1, category: businessType, search: location }));
            refetch();
          }}
          onError={(msg) => toast(msg, "error")}
        />
      )}

      {confirmExtract && (
        <ConfirmModal
          title="Extract emails from websites?"
          description="This will visit each lead's website to find emails. It may take some time."
          confirmLabel="Extract"
          onConfirm={handleExtractEmails}
          onCancel={() => setConfirmExtract(false)}
        />
      )}

      {deleteId && (
        <ConfirmModal
          title="Delete this lead?"
          description="This action cannot be undone."
          confirmLabel="Delete"
          confirmClass="bg-red-600 hover:bg-red-700"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setShowScrapeModal(true)}
          disabled={extracting}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
        >
          🔍 Scrape Leads
        </button>
        <button
          onClick={() => setConfirmExtract(true)}
          disabled={extracting}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
        >
          {extracting ? <><Spinner /> Processing...</> : "📧 Extract Emails"}
        </button>
      </div>

      {/* Summary Cards */}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <SummaryCard label="Total Leads" value={data.total} color="text-blue-600" />
          <SummaryCard label="With Email" value={withEmail} color="text-green-600" />
          <SummaryCard label="Without Email" value={leads.length - withEmail} color="text-yellow-600" />
          <SummaryCard label="With Website" value={withWebsite} color="text-orange-500" />
        </div>
      )}

      {/* Breakdowns */}
      {leads.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Top Categories</p>
            {byCategory.map(([label, count]) => (
              <BreakdownBar key={label} label={label} count={count} max={maxCat} />
            ))}
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Top Locations</p>
            {byLocation.map(([label, count]) => (
              <BreakdownBar key={label} label={label} count={count} max={maxLoc} />
            ))}
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by name, category, location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="text"
          placeholder="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-48 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {(filters.search || filters.category) && (
          <button
            onClick={() => { setSearch(""); setCategory(""); setFilters({ page: 1, limit: 20 }); }}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Clear
          </button>
        )}
        <button
          onClick={handleExportCsv}
          disabled={exporting}
          className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 whitespace-nowrap disabled:opacity-50 flex items-center gap-2"
        >
          {exporting ? <><Spinner /> Exporting...</> : "Export CSV"}
        </button>
        <button
          onClick={handleExportEnriched}
          disabled={exportingEnriched}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700 whitespace-nowrap disabled:opacity-50 flex items-center gap-2"
        >
          {exportingEnriched ? <><Spinner /> Exporting...</> : "⬇ Export Enriched Leads"}
        </button>
      </div>

      {loading && <p className="text-center text-gray-500 py-8">Loading...</p>}
      {error && <p className="text-center text-red-500 py-4">{error}</p>}

      {!loading && data && (
        <>
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">{data.total} lead{data.total !== 1 ? "s" : ""} found</p>
            <select
              value={filters.limit}
              onChange={(e) => setFilters((f) => ({ ...f, limit: Number(e.target.value), page: 1 }))}
              className="text-sm border border-gray-300 rounded px-2 py-1"
            >
              {[10, 20, 50, 100].map((n) => (
                <option key={n} value={n}>{n} per page</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={enrichedOnly}
              onChange={(e) => setEnrichedOnly(e.target.checked)}
              className="w-4 h-4 accent-green-600"
            />
            Show only enriched leads
            {enrichedOnly && (
              <span className="ml-1 bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">
                {visibleLeads.length} shown
              </span>
            )}
          </label>
          <LeadTable leads={visibleLeads} onDelete={(id) => setDeleteId(id)} />
          <Pagination
            page={data.page}
            pages={data.pages}
            onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
          />
        </>
      )}
    </div>
  );
}
