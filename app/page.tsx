"use client";

import { useState } from "react";
import jsPDF from "jspdf";

interface AuditReport {
  report: string;
}

export default function Home() {
  const [url, setUrl] = useState<string>("");
  const [goal, setGoal] = useState<string>("");
  const [keyword, setKeyword] = useState<string>("");
  const [report, setReport] = useState<AuditReport | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const runAudit = async (): Promise<void> => {
    setLoading(true);
    setReport(null);

    try {
      const res = await fetch("/api/run-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, goal, keyword }),
      });

      if (!res.ok) throw new Error("API response not OK");

      const data = await res.json();
      setReport(data);
    } catch (err) {
      console.error("Audit failed:", err);
      setReport({ report: "Error: Unable to complete audit. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Clean up Markdown & emoji artifacts
  const clean = (text: string): string =>
    text
      .replace(/\*\*\*/g, "")
      .replace(/\*\*/g, "")
      .replace(/#+/g, "")
      .replace(/[🚨💡⚠️]/g, "")
      .replace(/\s{2,}/g, " ")
      .trim();

  // 🔹 PDF Generation
  const downloadPDF = (): void => {
    if (!report?.report) return;

    const doc = new jsPDF();
    let y = 20;

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(16);
    doc.text(`SEO Audit Report for ${url}`, 20, y);
    y += 15;

    // Helper for adding sections
    const writeSection = (title: string, text: string, startY: number): number => {
      let localY = startY + 10;
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(13);
      doc.text(title, 20, localY);
      localY += 8;

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(11);
      const lines = doc.splitTextToSize(clean(text), 170);
      doc.text(lines, 20, localY);

      return localY + lines.length * 6;
    };

    // Split and extract sections safely
    const sections = [
      { name: "Critical Issues — Fix Immediately", key: "critical" },
      { name: "Important Optimisations — Fix Soon", key: "important" },
      { name: "Recommended Enhancements — Nice to Have", key: "recommended" },
    ];

    const reportText = report.report;
    sections.forEach((section) => {
      const content =
        reportText
          .split(/(###|---|\*\*\*)/gi)
          .find((p: string) => p.toLowerCase().includes(section.key)) || 
        "No findings in this category.";
      y = writeSection(section.name, content, y);
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save(`SEO_Audit_${url.replace(/https?:\/\//, "").replace(/\//g, "_")}.pdf`);
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-start p-8 transition-all duration-300 ease-in-out">
      <h1 className="text-xl font-semibold text-[#0A1B2A] text-center mb-2">
        Audit your website. Fix what matters. Rank faster.
      </h1>
      <p className="text-[#334155] mb-8 text-center">
        Professional-grade SEO insights in no time — powered by{" "}
        <span className="font-semibold text-[#0ABAB5]">eficiatech</span>.
      </p>

      <div className="max-w-md w-full mx-auto space-y-4">
        <input
          type="text"
          placeholder="https://example.com"
          className="w-full border border-gray-300 p-3 rounded"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <select
          className="w-full border border-gray-300 p-3 rounded"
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
          className="w-full border border-gray-300 p-3 rounded"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <button
          onClick={runAudit}
          disabled={loading}
          className="bg-[#0ABAB5] text-white px-6 py-3 rounded w-full font-semibold hover:bg-[#089d9a] transition duration-200 ease-in-out"
        >
          {loading ? "Running Audit..." : "Run My Free Audit"}
        </button>
      </div>

      {report && (
        <div className="mt-10 text-left max-w-3xl mx-auto w-full transition-all duration-500 ease-in-out">
          <h2 className="text-lg font-bold mb-4 text-[#0A1B2A]">
            ✅ SEO Audit Report for {url}
          </h2>
          <button
            onClick={downloadPDF}
            className="bg-[#0A1B2A] text-white px-4 py-2 rounded mb-4 flex items-center hover:bg-[#0ABAB5] transition-colors"
          >
            <span className="mr-2">📄</span> Download PDF
          </button>
          <div className="bg-white p-6 rounded-lg border border-gray-200 text-sm leading-relaxed shadow-md text-[#0A1B2A] whitespace-pre-line">
            {clean(report.report)}
          </div>
        </div>
      )}
    </main>
  );
}

