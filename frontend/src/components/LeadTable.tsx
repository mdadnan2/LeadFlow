import type { Lead } from "../types";

interface Props {
  leads: Lead[];
  onDelete: (id: string) => void;
}

const SOURCE_STYLES: Record<string, string> = {
  apify:  "bg-blue-100 text-blue-700",
  manual: "bg-gray-100 text-gray-600",
  csv:    "bg-orange-100 text-orange-700",
  api:    "bg-teal-100 text-teal-700",
  other:  "bg-slate-100 text-slate-600",
};

function SourceBadge({ source }: { source: string }) {
  const style = SOURCE_STYLES[source] ?? SOURCE_STYLES.other;
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${style}`}>
      {source}
    </span>
  );
}

function StatusBadge({ email }: { email?: string }) {
  return email
    ? <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-medium">Enriched</span>
    : <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs font-medium">Scraped</span>;
}

function Quality({ lead }: { lead: Lead }) {
  const stars =
    lead.phone && lead.email && lead.website ? 3
    : lead.phone && lead.website ? 2
    : lead.phone ? 1
    : 0;
  return (
    <span className="text-yellow-400 text-base" title={`${stars} star quality`}>
      {"★".repeat(stars)}
      <span className="text-gray-300">{"★".repeat(3 - stars)}</span>
    </span>
  );
}

export default function LeadTable({ leads, onDelete }: Props) {
  if (leads.length === 0)
    return <p className="text-center text-gray-500 py-8">No leads found.</p>;

  const copy = (text: string) => navigator.clipboard.writeText(text);

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
          <tr>
            {["Name", "Phone", "Email", "Status", "Category", "Location", "Source", "Quality", "Actions", ""].map((h) => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {leads.map((lead) => (
            <tr key={lead._id} className={lead.email ? "bg-green-50 hover:bg-green-100" : "hover:bg-gray-50"}>
              <td className="px-4 py-3 font-medium text-gray-900">{lead.name}</td>
              <td className="px-4 py-3 text-gray-600">{lead.phone}</td>
              <td className="px-4 py-3">
                {lead.email
                  ? <span className="text-green-700 font-medium">{lead.email}</span>
                  : <span className="text-gray-400 text-xs">Not Extracted</span>}
              </td>
              <td className="px-4 py-3"><StatusBadge email={lead.email} /></td>
              <td className="px-4 py-3">
                <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs">
                  {lead.category}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-600">{lead.location || "—"}</td>
              <td className="px-4 py-3"><SourceBadge source={lead.source} /></td>
              <td className="px-4 py-3"><Quality lead={lead} /></td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  {lead.phone && (
                    <button onClick={() => copy(lead.phone)} title="Copy phone" className="text-gray-400 hover:text-blue-600 text-xs">📋</button>
                  )}
                  {lead.website && (
                    <a href={/^https?:\/\//.test(lead.website) ? lead.website : `https://${lead.website}`} target="_blank" rel="noopener noreferrer" title="Open website" className="text-gray-400 hover:text-green-600 text-xs">🌐</a>
                  )}
                  {lead.email && (
                    <a href={`mailto:${lead.email}`} title="Send email" className="text-gray-400 hover:text-purple-600 text-xs">✉️</a>
                  )}
                </div>
              </td>
              <td className="px-4 py-3">
                <button onClick={() => onDelete(lead._id)} className="text-red-500 hover:text-red-700 text-xs font-medium">
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
