import { useState } from "react";
import { leadsApi } from "../services/leadsApi";
import type { BulkResult } from "../types";

export default function BulkUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [jsonText, setJsonText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BulkResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async () => {
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      let res;
      if (file) {
        res = await leadsApi.bulkCsv(file);
      } else if (jsonText.trim()) {
        const parsed = JSON.parse(jsonText);
        res = await leadsApi.bulkJson(parsed);
      } else {
        setError("Please provide a CSV file or JSON data.");
        return;
      }
      if (res.success && res.data) setResult(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* CSV Upload */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-gray-800 mb-3">Upload CSV File</h2>
        <p className="text-xs text-gray-500 mb-3">
          CSV must have columns: <code className="bg-gray-100 px-1 rounded">name, phone, category</code> (required) + optional: email, website, location, source
        </p>
        <input
          type="file"
          accept=".csv"
          onChange={(e) => { setFile(e.target.files?.[0] || null); setJsonText(""); }}
          className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        {file && <p className="text-xs text-gray-500 mt-2">Selected: {file.name}</p>}
      </div>

      {/* JSON Upload */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-gray-800 mb-3">Paste JSON Array</h2>
        <textarea
          rows={8}
          placeholder='[{"name":"Acme Corp","phone":"9876543210","category":"Restaurant","location":"Mumbai"}]'
          value={jsonText}
          onChange={(e) => { setJsonText(e.target.value); setFile(null); }}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <button
        onClick={handleUpload}
        disabled={loading || (!file && !jsonText.trim())}
        className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Upload Leads"}
      </button>

      {error && <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">{error}</p>}

      {result && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 space-y-2">
          <h3 className="font-semibold text-green-800">Upload Complete</h3>
          <div className="flex gap-6 text-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-700">{result.inserted}</p>
              <p className="text-green-600">Inserted</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">{result.skipped}</p>
              <p className="text-yellow-600">Skipped (duplicates)</p>
            </div>
          </div>
          {result.errors.length > 0 && (
            <details className="mt-2">
              <summary className="text-xs text-red-600 cursor-pointer">{result.errors.length} error(s)</summary>
              <ul className="mt-1 text-xs text-red-500 space-y-1">
                {result.errors.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
