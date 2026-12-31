import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  Copy,
  Download,
  FileUp,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { SAMPLE_TENDER_TEXTS } from "../../data/blueprintData";
import type { AIAnalysisResult, CompanyProfile } from "../../types/tender";
import { EligibilityLabel } from "./TenderDetailModal";

interface AIAnalyzerViewProps {
  companyProfile: CompanyProfile;
}

export function AIAnalyzerView({ companyProfile }: AIAnalyzerViewProps) {
  const [mode, setMode] = useState<"pdf" | "text">("pdf");
  const [pdfFile, setPdfFile] = useState<{ name: string; sizeKb: number; base64: string } | null>(
    null
  );
  const [rawText, setRawText] = useState(SAMPLE_TENDER_TEXTS[0].text);
  const [compareProfile, setCompareProfile] = useState(true);
  const [outputView, setOutputView] = useState<"report" | "json">("report");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [meta, setMeta] = useState<{ model: string; analysedAt: string; fileName: string } | null>(
    null
  );
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    setError(null);
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a valid PDF tender document (.pdf).");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("Please upload a PDF smaller than 15 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPdfFile({
        name: file.name,
        sizeKb: Math.round(file.size / 1024),
        base64: String(reader.result || ""),
      });
    };
    reader.onerror = () => setError("Could not read the selected PDF file.");
    reader.readAsDataURL(file);
  };

  const handleRunAnalysis = async () => {
    setError(null);
    setResult(null);
    if (mode === "pdf" && !pdfFile) {
      setError("Please choose a PDF file to analyse, or switch to Paste Tender Text.");
      return;
    }
    if (mode === "text" && rawText.trim().length < 25) {
      setError("Please paste at least a short tender notice excerpt to analyse.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/ai/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pdfBase64: mode === "pdf" ? pdfFile?.base64 : undefined,
          mimeType: mode === "pdf" ? "application/pdf" : undefined,
          fileName: mode === "pdf" ? pdfFile?.name : "Pasted Tender Notice",
          text: mode === "text" ? rawText : undefined,
          companyProfile: compareProfile ? companyProfile : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Analysis failed. Please check the document and retry.");
      } else {
        setResult(data.analysis as AIAnalysisResult);
        setMeta(data.metadata);
      }
    } catch {
      setError("Network error while reaching the analysis server. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyJson = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(result.reference_number || "tender-analysis").replace(/[^a-z0-9_-]/gi, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h2 className="text-xl font-bold text-[#0F223D]">AI Tender Document Analyzer</h2>
          <p className="text-sm text-[#475569] mt-1">
            Upload a tender PDF or paste notice text to extract structured requirements,
            page-level evidence citations, risk flags, and eligibility checks matching
            Appendix B of the blueprint.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/60 rounded-lg shrink-0">
          <button
            onClick={() => setMode("pdf")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === "pdf"
                ? "bg-white text-[#0F223D] shadow-sm"
                : "text-[#475569] hover:text-[#0F223D]"
            }`}
          >
            Upload PDF
          </button>
          <button
            onClick={() => setMode("text")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === "text"
                ? "bg-white text-[#0F223D] shadow-sm"
                : "text-[#475569] hover:text-[#0F223D]"
            }`}
          >
            Paste Tender Text
          </button>
        </div>
      </div>

      {/* Input Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
        {mode === "pdf" ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileChange(e.dataTransfer.files?.[0] ?? null);
            }}
            className="border border-dashed border-[#94A3B8] rounded-xl p-8 text-center bg-[#F8FAFC] hover:bg-[#F1F5F9]/60 transition-colors"
          >
            <FileUp className="w-7 h-7 mx-auto text-[#2563EB] mb-3" strokeWidth={1.6} />
            {pdfFile ? (
              <div>
                <p className="text-sm font-semibold text-[#0F223D]">{pdfFile.name}</p>
                <p className="text-xs text-[#64748B] mt-1 tabular-nums">
                  {pdfFile.sizeKb} KB · Ready for structured extraction
                </p>
                <button
                  onClick={() => setPdfFile(null)}
                  className="mt-3 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                >
                  Choose a different PDF
                </button>
              </div>
            ) : (
              <div>
                <p className="text-sm font-medium text-[#0F223D]">
                  Drop a tender NIT / RFP PDF here, or browse from your device
                </p>
                <p className="text-xs text-[#64748B] mt-1">
                  Supports scanned or digital PDFs up to 15 MB · Treated strictly as
                  untrusted input data
                </p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 px-4 py-2 text-xs font-semibold text-[#0F223D] bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
                >
                  Select PDF File
                </button>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="tender-text"
                className="text-xs font-semibold text-[#334155]"
              >
                Tender Notice Text
              </label>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#64748B]">Load sample:</span>
                {SAMPLE_TENDER_TEXTS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => setRawText(sample.text)}
                    className="text-[#2563EB] font-medium hover:underline cursor-pointer"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              id="tender-text"
              rows={9}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste tender notice text, scope of work, and eligibility clauses..."
              className="w-full p-3.5 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
            />
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#F1F5F9]">
          <label className="inline-flex items-center gap-2 text-xs text-[#334155] cursor-pointer">
            <input
              type="checkbox"
              checked={compareProfile}
              onChange={(e) => setCompareProfile(e.target.checked)}
              className="rounded border-[#CBD5E1]"
            />
            Compare eligibility against active profile ({companyProfile.companyName})
          </label>

          <button
            onClick={handleRunAnalysis}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analysing Document...
              </>
            ) : (
              "Run AI Extraction"
            )}
          </button>
        </div>

        {error && (
          <div
            className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-start gap-2"
            role="alert"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Results View */}
      {loading && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4 animate-pulse">
          <div className="h-5 bg-[#E2E8F0] rounded w-2/5" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="h-14 bg-[#F1F5F9] rounded-lg" />
            <div className="h-14 bg-[#F1F5F9] rounded-lg" />
            <div className="h-14 bg-[#F1F5F9] rounded-lg" />
            <div className="h-14 bg-[#F1F5F9] rounded-lg" />
          </div>
          <div className="h-24 bg-[#F1F5F9] rounded-lg" />
        </div>
      )}

      {result && !loading && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                <span className="font-mono text-[#0F223D] font-medium">
                  {result.reference_number}
                </span>
                <span aria-hidden="true">·</span>
                <span>Verification: {result.verification_status}</span>
                {meta && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{meta.fileName}</span>
                  </>
                )}
              </div>
              <h3 className="mt-1 text-base font-bold text-[#0F223D]">
                {result.tender_title}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg">
                <button
                  onClick={() => setOutputView("report")}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    outputView === "report"
                      ? "bg-white text-[#0F223D] shadow-sm"
                      : "text-[#475569]"
                  }`}
                >
                  Report
                </button>
                <button
                  onClick={() => setOutputView("json")}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    outputView === "json"
                      ? "bg-white text-[#0F223D] shadow-sm"
                      : "text-[#475569]"
                  }`}
                >
                  JSON
                </button>
              </div>
              <button
                onClick={handleCopyJson}
                className="p-2 text-[#475569] hover:text-[#0F223D] border border-[#CBD5E1] rounded-lg bg-white cursor-pointer"
                title="Copy JSON output"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleDownloadJson}
                className="p-2 text-[#475569] hover:text-[#0F223D] border border-[#CBD5E1] rounded-lg bg-white cursor-pointer"
                title="Download JSON report"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {copied && (
            <div className="px-6 py-1.5 bg-emerald-50 text-emerald-800 text-xs border-b border-emerald-100">
              Structured JSON copied to clipboard.
            </div>
          )}

          {outputView === "json" ? (
            <pre className="p-6 text-xs font-mono bg-[#0A172B] text-[#E2E8F0] overflow-x-auto max-h-[540px] workspace-scroll">
              {JSON.stringify(result, null, 2)}
            </pre>
          ) : (
            <div className="p-6 space-y-6">
              <p className="text-sm text-[#334155] leading-relaxed">{result.summary}</p>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-4 border-y border-[#E2E8F0] text-xs">
                <div>
                  <p className="text-[#64748B]">Estimated Value</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#0F223D] tabular-nums">
                    {result.tender_value ?? "Unknown / Not stated"}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">EMD</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#0F223D] tabular-nums">
                    {result.emd ?? "Unknown / Not stated"}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">Tender Fee</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#0F223D] tabular-nums">
                    {result.tender_fee ?? "Unknown / Not stated"}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">Submission Deadline</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#0F223D] tabular-nums">
                    {result.submission_deadline ?? "Unknown / Not stated"}
                  </p>
                </div>
              </div>

              {result.risk_flags.length > 0 && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <h4 className="text-xs font-semibold text-amber-900 mb-2">
                    Risk Flags Detected
                  </h4>
                  <ul className="space-y-1 text-xs text-amber-900">
                    {result.risk_flags.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-semibold text-[#0F223D] mb-2">
                    Scope of Work
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[#334155]">
                    {result.scope_of_work.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#0F223D] mb-2">
                    Required Documents & Annexures
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[#334155]">
                    {result.required_documents.map((d) => (
                      <li key={d}>• {d}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {result.eligibility_check.length > 0 && (
                <div className="pt-4 border-t border-[#E2E8F0]">
                  <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F223D] mb-3">
                    <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                    Eligibility Assessment vs. {companyProfile.companyName}
                  </h4>
                  <div className="divide-y divide-[#F1F5F9] border border-[#E2E8F0] rounded-lg">
                    {result.eligibility_check.map((row) => (
                      <div
                        key={row.criterion}
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#0F223D]">{row.criterion}</p>
                          <p className="text-[#64748B] mt-0.5">{row.reason}</p>
                        </div>
                        <EligibilityLabel status={row.status} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.source_pages.length > 0 && (
                <div className="pt-4 border-t border-[#E2E8F0]">
                  <h4 className="text-xs font-semibold text-[#0F223D] mb-3">
                    Source-Page Evidence Excerpts
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {result.source_pages.map((ev, i) => (
                      <div
                        key={`${ev.field}-${i}`}
                        className="p-3.5 border border-[#E2E8F0] rounded-lg bg-[#F8FAFC]"
                      >
                        <div className="flex justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#0F223D]">{ev.field}</span>
                          <span className="font-mono text-[#2563EB]">
                            {ev.page_reference}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#475569] italic">
                          &ldquo;{ev.excerpt}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
