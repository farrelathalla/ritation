"use client";

import { MTDRow } from "@/lib/types";
import { VALID_NO_POL } from "@/lib/noPol";

type Props = {
  data: MTDRow[];
};

export default function MTDTable({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-4xl mb-3">📭</p>
        <p>Tidak ada data dengan filter yang dipilih</p>
      </div>
    );
  }

  // Group by month
  const monthMap: Record<string, { label: string; rows: MTDRow[] }> = {};
  for (const row of data) {
    if (!monthMap[row.month]) {
      monthMap[row.month] = { label: row.month_label, rows: [] };
    }
    monthMap[row.month].rows.push(row);
  }

  const months = Object.keys(monthMap).sort();

  return (
    <div className="space-y-6">
      {months.map((month) => {
        const { label, rows } = monthMap[month];
        const totalRitase = rows.reduce(
          (a, b) => a + Number(b.total_ritase),
          0
        );
        const totalTonase = rows.reduce(
          (a, b) => a + Number(b.total_tonase),
          0
        );

        return (
          <div
            key={month}
            className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden"
          >
            <div className="px-5 py-3 border-b border-gray-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-yellow-400 flex items-center gap-2">
                📅 MTD — {label}
              </h3>
              <div className="flex gap-4 text-xs text-gray-400">
                <span>
                  Total Ritase:{" "}
                  <span className="text-white font-semibold">
                    {totalRitase.toLocaleString()}
                  </span>
                </span>
                <span>
                  Total Tonase:{" "}
                  <span className="text-blue-300 font-semibold">
                    {Number(totalTonase).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    T
                  </span>
                </span>
                <span>
                  Avg Ton/Rit:{" "}
                  <span className="text-green-300 font-semibold">
                    {totalRitase > 0
                      ? (totalTonase / totalRitase).toFixed(2)
                      : "0.00"}{" "}
                    T
                  </span>
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-800/60 text-gray-400 text-xs uppercase tracking-wider">
                    <th className="text-left px-5 py-3">No Polisi</th>
                    <th className="text-right px-4 py-3">Total Ritase</th>
                    <th className="text-right px-4 py-3">Total Tonase (T)</th>
                    <th className="text-right px-5 py-3">Avg Ton / Rit</th>
                  </tr>
                </thead>{" "}
                <tbody>
                  {rows.map((row, i) => {
                    const isRegistered = VALID_NO_POL.includes(row.no_pol);
                    return (
                      <tr
                        key={row.no_pol}
                        className={`border-t border-gray-800/60 hover:bg-gray-800/40 transition-colors ${
                          i % 2 === 0 ? "" : "bg-gray-800/20"
                        }`}
                      >
                        <td className="px-5 py-3 whitespace-nowrap">
                          <span className="font-mono font-semibold text-yellow-400">
                            {row.no_pol}
                          </span>
                          {!isRegistered && (
                            <span className="ml-2 text-[10px] bg-orange-500/20 text-orange-400 border border-orange-500/30 px-1.5 py-0.5 rounded-full">
                              belum terdaftar
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right text-white font-medium">
                          {Number(row.total_ritase).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right text-blue-300">
                          {Number(row.total_tonase).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>{" "}
                        <td className="px-5 py-3 text-right text-green-300">
                          {Number(row.avg_tonase_per_rit).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-yellow-500/30 bg-gray-800/60 font-bold">
                    <td className="px-5 py-3 text-yellow-400">SUBTOTAL</td>
                    <td className="px-4 py-3 text-right text-white">
                      {totalRitase.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right text-blue-300">
                      {Number(totalTonase).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-5 py-3 text-right text-green-300">
                      {totalRitase > 0
                        ? (totalTonase / totalRitase).toFixed(2)
                        : "0.00"}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
