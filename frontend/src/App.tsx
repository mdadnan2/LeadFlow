import { useState } from "react";
import LeadListPage from "./pages/LeadListPage";
import AddLeadPage from "./pages/AddLeadPage";
import BulkUploadPage from "./pages/BulkUploadPage";

type Tab = "list" | "add" | "bulk";

const tabs: { id: Tab; label: string }[] = [
  { id: "list", label: "All Leads" },
  { id: "add", label: "Add Lead" },
  { id: "bulk", label: "Bulk Upload" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("list");

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900">Lead Management</h1>
          <nav className="flex gap-1">
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  tab === id
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          {tabs.find((t) => t.id === tab)?.label}
        </h2>
        {tab === "list" && <LeadListPage />}
        {tab === "add" && <AddLeadPage />}
        {tab === "bulk" && <BulkUploadPage />}
      </main>
    </div>
  );
}
