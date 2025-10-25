"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import html2pdf from "html2pdf.js";

// Types
type ViewState = "hero" | "loading" | "results";

interface AuditRequest {
  url: string;
  goal?: string;
  keyword?: string;
}

export default function Page() {
  const [viewState, setViewState] = useState<ViewState>("hero");
  const [auditData, setAuditData] = useState<AuditRequest | null>(null);
  const [report, setReport] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // ---------------------------
  // AUDIT HANDLER (API ROUTE)
  // ---------------------------
  const handleAudit = async (data: AuditRequest) => {
    setAuditData(data);
    setViewState("loading");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/run-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Audit request failed");
      const result = await res.json();

      if (!result?.report) throw new Error("No report generated");

      setReport(result.report);
      setViewState("results");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong");
      setViewState("hero");
    } finally {
      setLoading(false);
    }
  };

  const handleNewAudit = () => {
    setViewState("hero");
    setAuditData(null);
    setReport("");
  };

  // ---------------------------
  // PDF EXPORT
  // ---------------------------
  const downloadPDF = () => {
    const element = document.getElementById("report-section");
    if (!element) return;

    const options = {
      margin: 10,
      filename: `SEO_Audit_${auditData?.url?.replace(/https?:\/\//, "")}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "pt", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(options).from(element).save();
  };

  // ---------------------------
  // LAYOUTS
  // ---------------------------

  // Hero view
  if (viewState === "hero") {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#0A1B2A] to-[#0ABAB5] flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <h1 className="text-3xl font-bold text-[#0A1B2A] mb-4">
            SEO Audit Pro
          </h1>
          <p className="text-[#334155] mb-6">
            Professional-grade SEO insights in no time — powered by{" "}
            <span className="font-semibold text-[#0ABAB5]">eficiatech</span>.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as HTMLFormElement;
              const url = (form.elements.namedItem("url") as HTMLInputElement)
                .value;
              const goal = (form.elements.namedItem("goal") as HTMLSelectElement)
                .value;
              const keyword = (
                form.elements.namedItem("keyword") as HTMLInputElement
              ).value;
              handleAudit({ url, goal, keyword });
            }}
            className="space-y-4 text-left"
          >
            <input
              type="text"
              name="url"
              placeholder="https://example.com"
              required
              className="w-full border border-gray-300 p-3 rounded text-gray-800 placeholder-gray-500 focus:border-[#0ABAB5] focus:ring-[#0ABAB5] outline-none"
            />
            <select
              name="goal"
              className="w-full border border-gray-300 p-3 rounded text-gray-800 placeholder-gray-500 focus:border-[#0ABAB5] focus:ring-[#0ABAB5]"
            >
              <option value="">Select your main goal</option>
              <option value="traffic">Traffic Growth</option>
              <option value="speed">Site Speed Improvement</option>
              <option value="migration">Migration Prep</option>
            </select>
            <input
              type="text"
              name="keyword"
              placeholder="Target Keyword (optional)"
              className="w-full border border-gray-300 p-3 rounded text-gray-800 placeholder-gray-500 focus:border-[#0ABAB5] focus:ring-[#0ABAB5]"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0ABAB5] text-white py-3 rounded font-semibold hover:bg-[#089d9a] transition-all duration-200 ease-in-out transform hover:scale-[1.02]"
            >
              {loading ? "Running Audit..." : "Run My Free Audit"}
            </button>
          </form>
          {error && (
            <p className="text-red-500 text-sm mt-3">Error: {error}</p>
          )}
        </div>
      </main>
    );
  }

  // Loading view
  if (viewState === "loading") {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#0A1B2A] to-[#0ABAB5] flex flex-col items-center justify-center text-white text-lg">
        <div className="animate-pulse text-center">
          <p className="mb-2">⚙️ Running audit...</p>
          <p className="text-sm text-gray-200">
            This may take a few seconds ⏳
          </p>
        </div>
      </main>
    );
  }

  // Results view
  if (viewState === "results") {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#0A1B2A] to-[#0ABAB5] flex flex-col items-center px-4 py-12 text-[#0A1B2A]">
        <div
          id="report-section"
          className="bg-white rounded-2xl shadow-lg p-8 max-w-3xl w-full"
        >
          <h2 className="text-2xl font-bold mb-4 text-[#0A1B2A]">
            ✅ SEO Audit Report for {auditData?.url}
          </h2>
          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={downloadPDF}
              className="bg-[#0A1B2A] text-white px-5 py-2 rounded font-medium hover:bg-[#0ABAB5] transition-all duration-200 ease-in-out"
            >
              📄 Download PDF
            </button>
            <button
              onClick={handleNewAudit}
              className="bg-gray-200 text-[#0A1B2A] px-5 py-2 rounded font-medium hover:bg-gray-300 transition-all duration-200 ease-in-out"
            >
              🔁 New Audit
            </button>
          </div>

          <div className="prose prose-slate max-w-none text-[#0A1B2A] whitespace-pre-line leading-relaxed">
            <ReactMarkdown>{report}</ReactMarkdown>
          </div>
        </div>
      </main>
    );
  }

  return null;
}