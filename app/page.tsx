"use client";

import { useState, useEffect, useCallback } from "react";
import { RitaseRecord, SummaryRow, MTDRow, FilterState } from "@/lib/types";
import InputForm from "@/components/InputForm";
import FilterPanel from "@/components/FilterPanel";
import SummaryTable from "@/components/SummaryTable";
import MTDTable from "@/components/MTDTable";
import RecordsTable from "@/components/RecordsTable";
import OcrImport from "@/components/OcrImport";
import NoPolManager from "@/components/NoPolManager";

export type { RitaseRecord, SummaryRow, MTDRow, FilterState };

export default function Home() {
  const [activeTab, setActiveTab] = useState<
    "input" | "monitor" | "ocr" | "nopol"
  >("monitor");
  const [filter, setFilter] = useState<FilterState>({
    month: "",
    no_pol: "",
    from: "",
    to: "",
  });
  const [summary, setSummary] = useState<SummaryRow[]>([]);
  const [mtd, setMTD] = useState<MTDRow[]>([]);
  const [records, setRecords] = useState<RitaseRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [viewMode, setViewMode] = useState<"summary" | "mtd" | "records">(
    "summary",
  );
  const [validNoPol, setValidNoPol] = useState<string[]>([]);

  const initDB = useCallback(async () => {
    if (initialized) return;
    try {
      await fetch("/api/init");
      setInitialized(true);
    } catch {}
  }, [initialized]);

  const fetchNoPol = useCallback(async () => {
    try {
      const res = await fetch("/api/nopol");
      const data = await res.json();
      if (data.data) setValidNoPol(data.data);
    } catch {}
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter.month) params.set("month", filter.month);
      if (filter.no_pol) params.set("no_pol", filter.no_pol);
      if (filter.from) params.set("from", filter.from);
      if (filter.to) params.set("to", filter.to);

      const res = await fetch(`/api/ritase?${params.toString()}`);
      const data = await res.json();
      setSummary(data.summary || []);
      setMTD(data.mtd || []);
      setRecords(data.records || []);
    } catch {}
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    initDB();
  }, [initDB]);

  useEffect(() => {
    if (initialized) fetchNoPol();
  }, [initialized, fetchNoPol]);

  useEffect(() => {
    if (initialized) fetchData();
  }, [initialized, fetchData]);

  const totalRitase = summary.reduce((a, b) => a + Number(b.total_ritase), 0);
  const totalTonase = summary.reduce((a, b) => a + Number(b.total_tonase), 0);
  const avgTonase =
    totalRitase > 0 ? (totalTonase / totalRitase).toFixed(2) : "0";

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="bg-gray-900 border-b border-yellow-500/30 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-yellow-500 flex items-center justify-center text-gray-900 font-bold text-xl">
              ⛏
            </div>
            <div>
              <h1 className="text-xl font-bold text-yellow-400">
                Monitoring Ritase Batu Bara
              </h1>
              <p className="text-xs text-gray-400">
                Coal Transport Monitoring System
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("monitor")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "monitor"
                  ? "bg-yellow-500 text-gray-900"
                  : "bg-gray-800 text-gray-300 hover:bg-gray-700"
              }`}
            >
              📊 Monitor
            </button>
            <button
              onClick={() => setActiveTab("input")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "input"
                  ? "bg-yellow-500 text-gray-900"
                  : "bg-gray-800 text-gray-300 hover:bg-gray-700"
              }`}
            >
              ➕ Input Data
            </button>
            <button
              onClick={() => setActiveTab("ocr")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "ocr"
                  ? "bg-yellow-500 text-gray-900"
                  : "bg-gray-800 text-gray-300 hover:bg-gray-700"
              }`}
            >
              📄 OCR Import
            </button>
            <button
              onClick={() => setActiveTab("nopol")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "nopol"
                  ? "bg-yellow-500 text-gray-900"
                  : "bg-gray-800 text-gray-300 hover:bg-gray-700"
              }`}
            >
              🚛 No Pol
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === "input" ? (
          <InputForm
            validNoPol={validNoPol}
            onSuccess={() => {
              fetchData();
              setActiveTab("monitor");
            }}
            existingRecords={records.map((r) => ({
              tanggal: r.tanggal,
              no_pol: r.no_pol,
            }))}
          />
        ) : activeTab === "ocr" ? (
          <OcrImport
            validNoPol={validNoPol}
            onSuccess={() => {
              fetchData();
              setActiveTab("monitor");
            }}
            existingRecords={records.map((r) => ({
              tanggal: r.tanggal,
              no_pol: r.no_pol,
            }))}
          />
        ) : activeTab === "nopol" ? (
          <NoPolManager
            validNoPol={validNoPol}
            onUpdate={fetchNoPol}
          />
        ) : (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gray-900 border border-yellow-500/20 rounded-xl p-4">
                <p className="text-xs text-gray-400 uppercase tracking-wide">
                  Total Ritase
                </p>
                <p className="text-3xl font-bold text-yellow-400 mt-1">
                  {totalRitase.toLocaleString()}
                </p>
              </div>
              <div className="bg-gray-900 border border-blue-500/20 rounded-xl p-4">
                <p className="text-xs text-gray-400 uppercase tracking-wide">
                  Total Tonase
                </p>
                <p className="text-3xl font-bold text-blue-400 mt-1">
                  {Number(totalTonase).toLocaleString()} T
                </p>
              </div>
              <div className="bg-gray-900 border border-green-500/20 rounded-xl p-4">
                <p className="text-xs text-gray-400 uppercase tracking-wide">
                  Avg Tonase / Rit
                </p>
                <p className="text-3xl font-bold text-green-400 mt-1">
                  {avgTonase} T
                </p>
              </div>
            </div>

            {/* Filter */}
            <FilterPanel
              filter={filter}
              setFilter={setFilter}
              validNoPol={validNoPol}
              onRefresh={fetchData}
              loading={loading}
            />

            {/* View Mode Tabs */}
            <div className="flex gap-2 border-b border-gray-800 overflow-x-auto">
              {[
                { key: "summary", label: "📋 Ringkasan per No Pol" },
                { key: "mtd", label: "📅 MTD per Bulan" },
                { key: "records", label: "🗂️ Data Detail" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setViewMode(tab.key as typeof viewMode)}
                  className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                    viewMode === tab.key
                      ? "border-yellow-500 text-yellow-400"
                      : "border-transparent text-gray-400 hover:text-gray-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin w-8 h-8 border-2 border-yellow-500 border-t-transparent rounded-full" />
              </div>
            ) : (
              <>
                {viewMode === "summary" && (
                  <SummaryTable data={summary} validNoPol={validNoPol} />
                )}
                {viewMode === "mtd" && (
                  <MTDTable data={mtd} validNoPol={validNoPol} />
                )}
                {viewMode === "records" && (
                  <RecordsTable
                    data={records}
                    onDelete={fetchData}
                    validNoPol={validNoPol}
                  />
                )}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
