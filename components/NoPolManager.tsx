"use client";

import { useState } from "react";

type Props = {
  validNoPol: string[];
  onUpdate: () => void;
};

export default function NoPolManager({ validNoPol, onUpdate }: Props) {
  const [newNoPol, setNewNoPol] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const filtered = validNoPol.filter((p) =>
    p.toLowerCase().includes(search.toLowerCase()),
  );

  const handleAdd = async () => {
    const formatted = newNoPol.trim().toUpperCase();
    if (!formatted) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/nopol", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ no_pol: formatted }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menambahkan");
      } else {
        setSuccess(`${formatted} berhasil ditambahkan`);
        setNewNoPol("");
        onUpdate();
        setTimeout(() => setSuccess(""), 2000);
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
    }

    setLoading(false);
  };

  const handleDelete = async (noPol: string) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(
        `/api/nopol?no_pol=${encodeURIComponent(noPol)}`,
        { method: "DELETE" },
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menghapus");
      } else {
        setSuccess(`${noPol} berhasil dihapus`);
        onUpdate();
        setTimeout(() => setSuccess(""), 2000);
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
    }

    setConfirmDelete(null);
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Add New */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4">
          Kelola No Polisi
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-900/40 border border-red-500/50 rounded-lg text-red-300 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 bg-green-900/40 border border-green-500/50 rounded-lg text-green-300 text-sm">
            {success}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={newNoPol}
            onChange={(e) => setNewNoPol(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Contoh: B 9999 SYX"
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-yellow-500 transition-colors"
          />
          <button
            onClick={handleAdd}
            disabled={loading || !newNoPol.trim()}
            className="bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-700 disabled:text-gray-500 text-gray-900 font-bold px-6 py-2 rounded-lg transition-colors"
          >
            Tambah
          </button>
        </div>
      </div>

      {/* List */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-800 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-300">
            🚛 Daftar No Polisi — {validNoPol.length} unit
          </h3>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari..."
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white w-48 focus:outline-none focus:border-yellow-500 transition-colors"
          />
        </div>

        <div className="divide-y divide-gray-800/60 max-h-[60vh] overflow-y-auto">
          {filtered.map((pol) => (
            <div
              key={pol}
              className="px-5 py-3 flex items-center justify-between hover:bg-gray-800/40 transition-colors"
            >
              <span className="font-mono font-semibold text-yellow-400">
                {pol}
              </span>

              {confirmDelete === pol ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">Hapus?</span>
                  <button
                    onClick={() => handleDelete(pol)}
                    disabled={loading}
                    className="text-xs bg-red-600 hover:bg-red-500 text-white px-2 py-1 rounded transition-colors disabled:opacity-50"
                  >
                    Ya
                  </button>
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded transition-colors"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(pol)}
                  className="text-xs text-gray-500 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-900/20"
                >
                  Hapus
                </button>
              )}
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">
                {search ? "Tidak ditemukan" : "Belum ada data"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
