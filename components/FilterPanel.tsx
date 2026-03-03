"use client";

import { FilterState } from "@/lib/types";

type Props = {
  filter: FilterState;
  setFilter: (f: FilterState) => void;
  validNoPol: string[];
  onRefresh: () => void;
  loading: boolean;
};

const MONTHS = [
  { value: "2024-01", label: "Jan 2024" },
  { value: "2024-02", label: "Feb 2024" },
  { value: "2024-03", label: "Mar 2024" },
  { value: "2024-04", label: "Apr 2024" },
  { value: "2024-05", label: "Mei 2024" },
  { value: "2024-06", label: "Jun 2024" },
  { value: "2024-07", label: "Jul 2024" },
  { value: "2024-08", label: "Ags 2024" },
  { value: "2024-09", label: "Sep 2024" },
  { value: "2024-10", label: "Okt 2024" },
  { value: "2024-11", label: "Nov 2024" },
  { value: "2024-12", label: "Des 2024" },
  { value: "2025-01", label: "Jan 2025" },
  { value: "2025-02", label: "Feb 2025" },
  { value: "2025-03", label: "Mar 2025" },
  { value: "2025-04", label: "Apr 2025" },
  { value: "2025-05", label: "Mei 2025" },
  { value: "2025-06", label: "Jun 2025" },
  { value: "2025-07", label: "Jul 2025" },
  { value: "2025-08", label: "Ags 2025" },
  { value: "2025-09", label: "Sep 2025" },
  { value: "2025-10", label: "Okt 2025" },
  { value: "2025-11", label: "Nov 2025" },
  { value: "2025-12", label: "Des 2025" },
  { value: "2026-01", label: "Jan 2026" },
  { value: "2026-02", label: "Feb 2026" },
  { value: "2026-03", label: "Mar 2026" },
];

export default function FilterPanel({
  filter,
  setFilter,
  validNoPol,
  onRefresh,
  loading,
}: Props) {
  const hasFilter = filter.month || filter.no_pol || filter.from || filter.to;

  const clearAll = () => {
    setFilter({ month: "", no_pol: "", from: "", to: "" });
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          🔍 Filter Data
        </h3>
        <div className="flex gap-2">
          {hasFilter && (
            <button
              onClick={clearAll}
              className="text-xs text-gray-400 hover:text-red-400 px-2 py-1 rounded border border-gray-700 hover:border-red-500/50 transition-colors"
            >
              ✕ Reset Filter
            </button>
          )}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="text-xs bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold px-3 py-1 rounded transition-colors disabled:opacity-50"
          >
            {loading ? "..." : "↻ Refresh"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Filter by Month (MTD) */}
        <div>
          <label className="block text-xs text-gray-400 mb-1">
            📅 Filter Bulan (MTD)
          </label>
          <select
            value={filter.month}
            onChange={(e) =>
              setFilter({ ...filter, month: e.target.value, from: "", to: "" })
            }
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-yellow-500"
          >
            <option value="">Semua Bulan</option>
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {/* Filter by No Pol */}
        <div>
          <label className="block text-xs text-gray-400 mb-1">
            🚛 Filter No Polisi
          </label>
          <select
            value={filter.no_pol}
            onChange={(e) => setFilter({ ...filter, no_pol: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-yellow-500"
          >
            <option value="">Semua No Pol</option>
            {validNoPol.map((pol) => (
              <option key={pol} value={pol}>
                {pol}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range From */}
        <div>
          <label className="block text-xs text-gray-400 mb-1">
            📆 Dari Tanggal
          </label>
          <input
            type="date"
            value={filter.from}
            onChange={(e) =>
              setFilter({ ...filter, from: e.target.value, month: "" })
            }
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-yellow-500"
          />
        </div>

        {/* Date Range To */}
        <div>
          <label className="block text-xs text-gray-400 mb-1">
            📆 Sampai Tanggal
          </label>
          <input
            type="date"
            value={filter.to}
            onChange={(e) =>
              setFilter({ ...filter, to: e.target.value, month: "" })
            }
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-yellow-500"
          />
        </div>
      </div>

      {/* Active filter tags */}
      {hasFilter && (
        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-800">
          <span className="text-xs text-gray-500">Filter aktif:</span>
          {filter.month && (
            <span className="text-xs bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded-full">
              Bulan:{" "}
              {MONTHS.find((m) => m.value === filter.month)?.label ||
                filter.month}
            </span>
          )}
          {filter.no_pol && (
            <span className="text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full">
              No Pol: {filter.no_pol}
            </span>
          )}
          {filter.from && (
            <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full">
              Dari: {filter.from}
            </span>
          )}
          {filter.to && (
            <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full">
              Sampai: {filter.to}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
