"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

export default function Home() {
  const [url, setUrl] = useState("");
  const [goal, setGoal] = useState("");
  const [keyword, setKeyword] = useState("");
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);

  // -------------------- RUN AUDIT --------------------
  const runAudit = async () => {
    if (!url) return alert("Please enter a valid website URL.");
    setLoading(true);

    try {
      const res = await fetch("/api/run-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, goal, keyword }),
      });

      if (!res.ok) throw new Error("Failed to generate audit report.");
      const data = await res.json();
      setReport(data.report || "No data returned.");
    } catch (err) {
      console.error(err);
      alert("Error running audit. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- DOWNLOAD PDF --------------------
  const handleDownloadPDF = async () => {
    if (typeof window === "undefined") return; // SSR guard

    const html2pdf = (await import("html2pdf.js")).default;
    const element = document.getElementById("report-content");
    if (!element) return;

    const options = {
      margin: 12,
      filename: `SEO_Audit_${url.replace(/https?:\/\//, "")}.pdf`,
      image: { type: "jpeg" as "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "pt", format: "a4", orientation: "portrait" },
    } as const;

    // Create a clone with styled branding for PDF
    const clone = element.cloneNode(true) as HTMLElement;
    clone.style.background = "#ffffff";
    clone.style.padding = "30px";
    clone.style.color = "#0A1B2A";
    clone.querySelectorAll("h2").forEach(h2 => {
      (h2 as HTMLElement).style.color = "#0ABAB5";
      (h2 as HTMLElement).style.borderBottom = "1px solid #E5E7EB";
      (h2 as HTMLElement).style.paddingBottom = "4px";
      (h2 as HTMLElement).style.marginBottom = "8px";
    });

    html2pdf().set(options).from(clone).save();
  };

  // -------------------- UI --------------------
  return (
    <main className="min-h-screen bg-[#F9FAFB] text-[#0A1B2A] flex flex-col items-center justify-start p-8">
      <div className="max-w-3xl w-full text-center space-y-6 mt-10">
        <h1 className="text-xl font-bold">
          Audit your website. Fix what matters. Rank faster.
        </h1>
        <p className="text-[#334155]">
          Professional-grade SEO insights in no time — powered by{" "}
          <span className="font-semibold text-[#0ABAB5]">eficiatech</span>.
        </p>

        {/* Input form */}
        <div className="space-y-3 mt-6">
          <input
            type="text"
            placeholder="https://example.com"
            className="w-full border border-gray-300 rounded-md p-3 text-sm"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <select
            className="w-full border border-gray-300 rounded-md p-3 text-sm"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          >
            <option value="">Select your main goal</option>
            <option value="traffic">Traffic Growth</option>
            <option value="speed">Site Speed Improvement</option>
            <option value="migration">Migration Prep</option>
          </select>
          <input
            type="text"
            placeholder="Target Keyword (optional)"
            className="w-full border border-gray-300 rounded-md p-3 text-sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />

          <button
            onClick={runAudit}
            disabled={loading}
            className="bg-[#0ABAB5] hover:bg-[#089E9A] text-white font-semibold py-3 w-full rounded-md transition"
          >
            {loading ? "Running Audit..." : "Run My Free Audit"}
          </button>
        </div>

        {/* Report Section */}
        {report && (
          <div className="mt-10 text-left bg-white rounded-xl border border-gray-200 shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#0ABAB5]">
                ✅ SEO Audit Report for {url}
              </h2>
              <button
                onClick={handleDownloadPDF}
                className="bg-[#0A1B2A] text-white text-sm font-medium px-3 py-2 rounded hover:bg-[#0ABAB5] transition"
              >
                ⬇ Download PDF
              </button>
            </div>

            <div id="report-content" className="prose max-w-none">
              <ReactMarkdown
                components={{
                  h3: ({ children }) => (
                    <h3 className="text-[#0ABAB5] font-semibold text-lg mt-4 mb-2 border-b border-gray-200 pb-1">
                      {children}
                    </h3>
                  ),
                  h4: ({ children }) => (
                    <h4 className="font-semibold text-[#0A1B2A] mt-3">
                      {children}
                    </h4>
                  ),
                  p: ({ children }) => (
                    <p className="text-[#334155] leading-relaxed text-sm mb-2">
                      {children}
                    </p>
                  ),
                  li: ({ children }) => (
                    <li className="text-[#334155] text-sm ml-5 list-disc mb-1">
                      {children}
                    </li>
                  ),
                }}
              >
                {report}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}