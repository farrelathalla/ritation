"use client";

import { SummaryRow } from "@/lib/types";
import { VALID_NO_POL } from "@/lib/noPol";

type Props = {
  data: SummaryRow[];
};

export default function SummaryTable({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-4xl mb-3">📭</p>
        <p>Tidak ada data dengan filter yang dipilih</p>
      </div>
    );
  }

  const totalRitase = data.reduce((a, b) => a + Number(b.total_ritase), 0);
  const totalTonase = data.reduce((a, b) => a + Number(b.total_tonase), 0);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-800">
        <h3 className="text-sm font-semibold text-gray-300">
          📋 Ringkasan per No Polisi &mdash; {data.length} unit
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-800/60 text-gray-400 text-xs uppercase tracking-wider">
              <th className="text-left px-5 py-3">No Polisi</th>
              <th className="text-center px-4 py-3">Jml Entri</th>
              <th className="text-right px-4 py-3">Total Ritase</th>
              <th className="text-right px-4 py-3">Total Tonase (T)</th>
              <th className="text-right px-5 py-3">Avg Ton / Rit</th>
            </tr>
          </thead>
          <tbody>
            {" "}
            {data.map((row, i) => {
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
                  <td className="px-4 py-3 text-center text-gray-400">
                    {row.jumlah_record}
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
              <td className="px-5 py-3 text-yellow-400">TOTAL</td>
              <td className="px-4 py-3 text-center text-gray-400">
                {data.reduce((a, b) => a + Number(b.jumlah_record), 0)}
              </td>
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
}
