"use client";

import { useState } from "react";
import { RitaseRecord } from "@/lib/types";
import { VALID_NO_POL } from "@/lib/noPol";

type Props = {
  data: RitaseRecord[];
  onDelete: () => void;
};

type EditState = {
  tanggal: string;
  no_pol: string;
  jumlah_ritase: string;
  jumlah_tonase: string;
};

export default function RecordsTable({ data, onDelete }: Props) {
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<EditState>({
    tanggal: "",
    no_pol: "",
    jumlah_ritase: "",
    jumlah_tonase: "",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await fetch(`/api/ritase?id=${id}`, { method: "DELETE" });
      onDelete();
    } catch {}
    setDeletingId(null);
    setConfirmId(null);
  };

  const startEdit = (row: RitaseRecord) => {
    setEditingId(row.id);
    setEditError("");
    setEditForm({
      tanggal: new Date(row.tanggal).toISOString().split("T")[0],
      no_pol: row.no_pol,
      jumlah_ritase: String(row.jumlah_ritase),
      jumlah_tonase: String(row.jumlah_tonase),
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditError("");
  };

  const saveEdit = async (id: number) => {
    setEditLoading(true);
    setEditError("");
    try {
      const res = await fetch("/api/ritase", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          tanggal: editForm.tanggal,
          no_pol: editForm.no_pol,
          jumlah_ritase: Number(editForm.jumlah_ritase),
          jumlah_tonase: Number(editForm.jumlah_tonase),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || "Gagal update");
      } else {
        setEditingId(null);
        onDelete(); // refresh data
      }
    } catch {
      setEditError("Terjadi kesalahan jaringan");
    }
    setEditLoading(false);
  };

  // Detect duplicate NO POL on same date
  const getDuplicateFlag = (row: RitaseRecord) => {
    const dateStr = new Date(row.tanggal).toISOString().split("T")[0];
    const dupes = data.filter((r) => {
      const rDate = new Date(r.tanggal).toISOString().split("T")[0];
      return r.id !== row.id && r.no_pol === row.no_pol && rDate === dateStr;
    });
    return dupes.length > 0;
  };

  // Sort: flagged rows first
  const sortedData = [...data].sort((a, b) => {
    const aFlag = getDuplicateFlag(a) || !VALID_NO_POL.includes(a.no_pol);
    const bFlag = getDuplicateFlag(b) || !VALID_NO_POL.includes(b.no_pol);
    if (aFlag && !bFlag) return -1;
    if (!aFlag && bFlag) return 1;
    return 0;
  });

  if (data.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-4xl mb-3">📭</p>
        <p>Tidak ada data dengan filter yang dipilih</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-800 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-300">
          🗂️ Data Detail — {data.length} entri
        </h3>
      </div>

      {editError && (
        <div className="mx-5 mt-3 p-2 bg-red-900/40 border border-red-500/50 rounded text-red-300 text-xs">
          ⚠️ {editError}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-800/60 text-gray-400 text-xs uppercase tracking-wider">
              <th className="text-left px-5 py-3">Tanggal</th>
              <th className="text-left px-4 py-3">No Polisi</th>
              <th className="text-right px-4 py-3">Ritase</th>
              <th className="text-right px-4 py-3">Tonase (T)</th>
              <th className="text-right px-4 py-3">Ton / Rit</th>
              <th className="text-center px-5 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, i) => {
              const isEditing = editingId === row.id;
              const tonPerRit =
                row.jumlah_ritase > 0
                  ? (Number(row.jumlah_tonase) / row.jumlah_ritase).toFixed(2)
                  : "0.00";
              const isRegistered = VALID_NO_POL.includes(row.no_pol);
              const isDuplicate = getDuplicateFlag(row);

              if (isEditing) {
                return (
                  <tr
                    key={row.id}
                    className="border-t border-yellow-500/40 bg-yellow-500/5"
                  >
                    <td className="px-5 py-2">
                      <input
                        type="date"
                        value={editForm.tanggal}
                        onChange={(e) =>
                          setEditForm((p) => ({
                            ...p,
                            tanggal: e.target.value,
                          }))
                        }
                        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white text-xs w-full focus:outline-none focus:border-yellow-500"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        value={editForm.no_pol}
                        onChange={(e) =>
                          setEditForm((p) => ({ ...p, no_pol: e.target.value }))
                        }
                        className={`bg-gray-800 border rounded px-2 py-1 text-white text-xs w-full focus:outline-none ${
                          editForm.no_pol &&
                          !VALID_NO_POL.includes(editForm.no_pol)
                            ? "border-orange-500"
                            : "border-gray-600 focus:border-yellow-500"
                        }`}
                      />
                      {editForm.no_pol &&
                        !VALID_NO_POL.includes(editForm.no_pol) && (
                          <span className="text-[10px] text-orange-400">
                            belum terdaftar
                          </span>
                        )}
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min="1"
                        value={editForm.jumlah_ritase}
                        onChange={(e) =>
                          setEditForm((p) => ({
                            ...p,
                            jumlah_ritase: e.target.value,
                          }))
                        }
                        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white text-xs w-20 text-right focus:outline-none focus:border-yellow-500"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editForm.jumlah_tonase}
                        onChange={(e) =>
                          setEditForm((p) => ({
                            ...p,
                            jumlah_tonase: e.target.value,
                          }))
                        }
                        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white text-xs w-24 text-right focus:outline-none focus:border-yellow-500"
                      />
                    </td>
                    <td className="px-4 py-2 text-right text-gray-500 text-xs">
                      —
                    </td>
                    <td className="px-5 py-2 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => saveEdit(row.id)}
                          disabled={editLoading}
                          className="text-xs bg-green-600 hover:bg-green-500 text-white px-2 py-1 rounded transition-colors disabled:opacity-50"
                        >
                          {editLoading ? "..." : "✓"}
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }

              return (
                <tr
                  key={row.id}
                  className={`border-t border-gray-800/60 hover:bg-gray-800/40 transition-colors ${
                    i % 2 === 0 ? "" : "bg-gray-800/20"
                  }`}
                >
                  <td className="px-5 py-3 text-gray-300 whitespace-nowrap">
                    {new Date(row.tanggal).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-mono font-semibold text-yellow-400">
                      {row.no_pol}
                    </span>
                    {!isRegistered && (
                      <span className="ml-2 text-[10px] bg-orange-500/20 text-orange-400 border border-orange-500/30 px-1.5 py-0.5 rounded-full">
                        belum terdaftar
                      </span>
                    )}
                    {isDuplicate && (
                      <span className="ml-2 text-[10px] bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded-full">
                        ⚠️ duplikat tanggal
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-white font-medium">
                    {Number(row.jumlah_ritase).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right text-blue-300">
                    {Number(row.jumlah_tonase).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="px-4 py-3 text-right text-green-300">
                    {tonPerRit}
                  </td>
                  <td className="px-5 py-3 text-center">
                    {confirmId === row.id ? (
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleDelete(row.id)}
                          disabled={deletingId === row.id}
                          className="text-xs bg-red-600 hover:bg-red-500 text-white px-2 py-1 rounded transition-colors disabled:opacity-50"
                        >
                          {deletingId === row.id ? "..." : "Ya, Hapus"}
                        </button>
                        <button
                          onClick={() => setConfirmId(null)}
                          className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded transition-colors"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => startEdit(row)}
                          className="text-xs text-gray-500 hover:text-yellow-400 transition-colors p-1 rounded hover:bg-yellow-900/20"
                          title="Edit data"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => setConfirmId(row.id)}
                          className="text-xs text-gray-500 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-900/20"
                          title="Hapus data"
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-5 py-3 border-t border-gray-800 text-xs text-gray-500 text-right">
        Total {data.length} entri ditampilkan
      </div>
    </div>
  );
}
