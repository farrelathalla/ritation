"use client";

import { useState } from "react";

type Props = {
  validNoPol: string[];
  onSuccess: () => void;
  existingRecords?: { tanggal: string; no_pol: string }[];
};

export default function InputForm({
  validNoPol,
  onSuccess,
  existingRecords = [],
}: Props) {
  const [form, setForm] = useState({
    tanggal: new Date().toISOString().split("T")[0],
    no_pol: "",
    jumlah_ritase: "",
    jumlah_tonase: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [nopolSearch, setNopolSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  const filteredNoPol = validNoPol.filter((p) =>
    p.toLowerCase().includes(nopolSearch.toLowerCase()),
  );

  const isValidNoPol = validNoPol.includes(form.no_pol);

  // Check for duplicate NO POL on same date
  const isDuplicateDate =
    form.no_pol && form.tanggal
      ? existingRecords.some((r) => {
          const dbDate = r.tanggal.split("T")[0];
          return r.no_pol === form.no_pol && dbDate === form.tanggal;
        })
      : false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    setLoading(true);
    try {
      const res = await fetch("/api/ritase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tanggal: form.tanggal,
          no_pol: form.no_pol,
          jumlah_ritase: Number(form.jumlah_ritase),
          jumlah_tonase: Number(form.jumlah_tonase),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan data");
      } else {
        setSuccess("Data berhasil disimpan!");
        setForm((prev) => ({
          ...prev,
          jumlah_ritase: "",
          jumlah_tonase: "",
        }));
        setTimeout(() => {
          setSuccess("");
          onSuccess();
        }, 1500);
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
        <h2 className="text-xl font-bold text-yellow-400 mb-6">
          Input Data Ritase
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-900/40 border border-red-500/50 rounded-lg text-red-300 text-sm flex items-start gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 bg-green-900/40 border border-green-500/50 rounded-lg text-green-300 text-sm flex items-center gap-2">
            <span>✅</span>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Tanggal */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              📅 Tanggal
            </label>
            <input
              type="date"
              value={form.tanggal}
              onChange={(e) =>
                setForm((p) => ({ ...p, tanggal: e.target.value }))
              }
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-yellow-500 transition-colors"
            />
          </div>

          {/* Duplicate Date Warning */}
          {isDuplicateDate && (
            <div className="p-3 bg-red-900/30 border border-red-500/40 rounded-lg text-red-300 text-sm flex items-start gap-2">
              <span>⚠️</span>
              <span>
                <strong>Peringatan:</strong> No Pol{" "}
                <strong>{form.no_pol}</strong> sudah ada data pada tanggal{" "}
                <strong>{form.tanggal}</strong>. Ini mungkin duplikat!
              </span>
            </div>
          )}

          {/* No Polisi */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-300 mb-1">
              🚛 No Polisi
            </label>
            <input
              type="text"
              value={nopolSearch || form.no_pol}
              placeholder="Ketik atau pilih No Pol..."
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
              onChange={(e) => {
                setNopolSearch(e.target.value);
                setForm((p) => ({ ...p, no_pol: e.target.value }));
                setShowDropdown(true);
              }}
              required
              className={`w-full bg-gray-800 border rounded-lg px-3 py-2 text-white focus:outline-none transition-colors ${
                form.no_pol && !isValidNoPol
                  ? "border-orange-500 focus:border-orange-400"
                  : form.no_pol && isValidNoPol
                    ? "border-green-500 focus:border-green-400"
                    : "border-gray-700 focus:border-yellow-500"
              }`}
            />
            {form.no_pol && !isValidNoPol && (
              <p className="text-xs text-orange-400 mt-1">
                ⚠️ No Pol belum terdaftar — tetap bisa diinput
              </p>
            )}
            {form.no_pol && isValidNoPol && (
              <p className="text-xs text-green-400 mt-1">✓ No Pol terdaftar</p>
            )}

            {showDropdown && filteredNoPol.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                {filteredNoPol.map((pol) => (
                  <button
                    key={pol}
                    type="button"
                    onMouseDown={() => {
                      setForm((p) => ({ ...p, no_pol: pol }));
                      setNopolSearch("");
                      setShowDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-gray-700 text-gray-200 transition-colors"
                  >
                    {pol}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Jumlah Ritase */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              🔄 Jumlah Ritase
            </label>
            <input
              type="number"
              min="1"
              value={form.jumlah_ritase}
              onChange={(e) =>
                setForm((p) => ({ ...p, jumlah_ritase: e.target.value }))
              }
              placeholder="Contoh: 8"
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-yellow-500 transition-colors"
            />
          </div>

          {/* Jumlah Tonase */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              ⚖️ Jumlah Tonase (Ton)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.jumlah_tonase}
              onChange={(e) =>
                setForm((p) => ({ ...p, jumlah_tonase: e.target.value }))
              }
              placeholder="Contoh: 245.50"
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-yellow-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !form.no_pol}
            className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-700 disabled:text-gray-500 text-gray-900 font-bold py-3 rounded-lg transition-colors"
          >
            {loading ? "Menyimpan..." : "💾 Simpan Data"}
          </button>
        </form>
      </div>

      {/* Valid No Pol List */}
      <div className="mt-6 bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-gray-400 mb-3">
          🚛 Daftar No Polisi Terdaftar
        </h3>
        <div className="flex flex-wrap gap-2">
          {validNoPol.map((pol) => (
            <button
              key={pol}
              type="button"
              onClick={() => setForm((p) => ({ ...p, no_pol: pol }))}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                form.no_pol === pol
                  ? "bg-yellow-500 text-gray-900 border-yellow-500"
                  : "bg-gray-800 text-gray-300 border-gray-700 hover:border-yellow-500/50"
              }`}
            >
              {pol}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
