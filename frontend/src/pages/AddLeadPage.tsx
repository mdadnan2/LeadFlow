import { useState } from "react";
import { leadsApi } from "../services/leadsApi";

interface FormData {
  name: string;
  phone: string;
  email: string;
  website: string;
  category: string;
  location: string;
  source: string;
}

const INITIAL: FormData = { name: "", phone: "", email: "", website: "", category: "", location: "", source: "manual" };

export default function AddLeadPage() {
  const [form, setForm] = useState<FormData>(INITIAL);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);
    setError(null);
    try {
      await leadsApi.create(form as any);
      setSuccess("Lead created successfully!");
      setForm(INITIAL);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to create lead";
      const fieldErrors = err.response?.data?.data;
      setError(fieldErrors ? JSON.stringify(fieldErrors, null, 2) : msg);
    } finally {
      setLoading(false);
    }
  };

  const fields: { name: keyof FormData; label: string; required?: boolean; type?: string }[] = [
    { name: "name", label: "Name", required: true },
    { name: "phone", label: "Phone", required: true },
    { name: "email", label: "Email", type: "email" },
    { name: "website", label: "Website", type: "url" },
    { name: "category", label: "Category", required: true },
    { name: "location", label: "Location" },
  ];

  return (
    <div className="max-w-lg mx-auto">
      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        {fields.map(({ name, label, required, type }) => (
          <div key={name}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
            <input
              name={name}
              type={type || "text"}
              value={form[name]}
              onChange={handleChange}
              required={required}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        ))}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
          <select
            name="source"
            value={form.source}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {["manual", "apify", "csv", "api", "other"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {success && <p className="text-green-600 text-sm bg-green-50 p-3 rounded-lg">{success}</p>}
        {error && <pre className="text-red-600 text-xs bg-red-50 p-3 rounded-lg overflow-auto">{error}</pre>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Add Lead"}
        </button>
      </form>
    </div>
  );
}
