"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { VALID_NO_POL } from "@/lib/noPol";

type OcrRow = {
  id: string;
  tanggal: string;
  no_pol: string;
  jumlah_ritase: number;
  jumlah_tonase: number;
};

type Props = {
  validNoPol: string[];
  onSuccess: () => void;
  existingRecords: { tanggal: string; no_pol: string }[];
};

type EditingRow = {
  id: string;
  tanggal: string;
  no_pol: string;
  jumlah_tonase: string;
};

export default function OcrImport({
  validNoPol,
  onSuccess,
  existingRecords,
}: Props) {
  const [rows, setRows] = useState<OcrRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditingRow>({
    id: "",
    tanggal: "",
    no_pol: "",
    jumlah_tonase: "",
  });
  const [addingManual, setAddingManual] = useState(false);
  const [manualForm, setManualForm] = useState({
    tanggal: new Date().toISOString().split("T")[0],
    no_pol: "",
    jumlah_tonase: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [editNoPolFocused, setEditNoPolFocused] = useState(false);
  const [manualNoPolFocused, setManualNoPolFocused] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup blob URL on unmount or when reset
  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  const getRowFlags = useCallback(
    (row: OcrRow, allRows: OcrRow[]) => {
      const flags: string[] = [];
      if (!validNoPol.includes(row.no_pol)) {
        flags.push("unregistered");
      }
      const duplicatesInList = allRows.filter(
        (r) =>
          r.id !== row.id &&
          r.no_pol === row.no_pol &&
          r.tanggal === row.tanggal,
      );
      if (duplicatesInList.length > 0) {
        flags.push("duplicate_in_list");
      }
      const duplicatesInDb = existingRecords.filter((r) => {
        const dbDate = r.tanggal.split("T")[0];
        return r.no_pol === row.no_pol && dbDate === row.tanggal;
      });
      if (duplicatesInDb.length > 0) {
        flags.push("duplicate_in_db");
      }
      return flags;
    },
    [validNoPol, existingRecords],
  );

  const sortedRows = [...rows].sort((a, b) => {
    const aFlags = getRowFlags(a, rows);
    const bFlags = getRowFlags(b, rows);
    const aScore =
      (aFlags.includes("unregistered") ? 2 : 0) +
      (aFlags.includes("duplicate_in_list") ||
      aFlags.includes("duplicate_in_db")
        ? 1
        : 0);
    const bScore =
      (bFlags.includes("unregistered") ? 2 : 0) +
      (bFlags.includes("duplicate_in_list") ||
      bFlags.includes("duplicate_in_db")
        ? 1
        : 0);
    return bScore - aScore;
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("File harus berformat PDF");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);
    setRows([]);
    setProgress("Mengunggah PDF ke Gemini AI...");

    // Create blob URL for preview (in-memory, no storage)
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    setPdfUrl(URL.createObjectURL(file));

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/ocr", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal memproses PDF");
        setLoading(false);
        setProgress("");
        return;
      }

      const parsed: OcrRow[] = data.rows.map(
        (r: {
          tanggal: string;
          no_pol: string;
          jumlah_ritase: number;
          jumlah_tonase: number;
        }) => ({
          id: `ocr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          tanggal: r.tanggal,
          no_pol: r.no_pol,
          jumlah_ritase: r.jumlah_ritase,
          jumlah_tonase: r.jumlah_tonase,
        }),
      );

      setRows(parsed);

      if (parsed.length === 0) {
        setError(
          "Tidak ada data yang terdeteksi. Pastikan PDF berisi tabel LAPORAN PENGANGKUTAN.",
        );
      }
    } catch (err) {
      console.error(err);
      setError("Gagal memproses PDF. Pastikan file PDF valid.");
    }

    setLoading(false);
    setProgress("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      const input = fileInputRef.current;
      if (input) {
        const dt = new DataTransfer();
        dt.items.add(file);
        input.files = dt.files;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  };

  const handleDelete = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const startEdit = (row: OcrRow) => {
    setEditingId(row.id);
    setEditForm({
      id: row.id,
      tanggal: row.tanggal,
      no_pol: row.no_pol,
      jumlah_tonase: String(row.jumlah_tonase),
    });
  };

  const saveEdit = () => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === editingId
          ? {
              ...r,
              tanggal: editForm.tanggal,
              no_pol: editForm.no_pol,
              jumlah_tonase: Number(editForm.jumlah_tonase),
            }
          : r,
      ),
    );
    setEditingId(null);
  };

  const addManualRow = () => {
    if (!manualForm.tanggal || !manualForm.no_pol || !manualForm.jumlah_tonase)
      return;

    const newRow: OcrRow = {
      id: `manual-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      tanggal: manualForm.tanggal,
      no_pol: manualForm.no_pol,
      jumlah_ritase: 1,
      jumlah_tonase: Number(manualForm.jumlah_tonase),
    };

    setRows((prev) => [...prev, newRow]);
    setManualForm({
      tanggal: manualForm.tanggal,
      no_pol: "",
      jumlah_tonase: "",
    });
    setAddingManual(false);
  };

  const handleAddAll = async () => {
    if (rows.length === 0) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      let successCount = 0;
      let errorCount = 0;

      for (const row of rows) {
        try {
          const res = await fetch("/api/ritase", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              tanggal: row.tanggal,
              no_pol: row.no_pol,
              jumlah_ritase: row.jumlah_ritase,
              jumlah_tonase: row.jumlah_tonase,
            }),
          });
          if (res.ok) {
            successCount++;
          } else {
            errorCount++;
          }
        } catch {
          errorCount++;
        }
      }

      if (errorCount === 0) {
        setSuccess(`Berhasil menambahkan ${successCount} data ritase!`);
        setRows([]);
        if (pdfUrl) {
          URL.revokeObjectURL(pdfUrl);
          setPdfUrl(null);
        }
        setTimeout(() => {
          setSuccess("");
          onSuccess();
        }, 2000);
      } else {
        setError(`${successCount} berhasil, ${errorCount} gagal ditambahkan.`);
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
    }

    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      {rows.length === 0 && !loading && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="bg-gray-900 border-2 border-dashed border-gray-700 hover:border-yellow-500/50 rounded-2xl p-12 text-center transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="text-5xl mb-4">📄</div>
          <h3 className="text-lg font-semibold text-gray-300 mb-2">
            Upload PDF Invoice
          </h3>
          <p className="text-sm text-gray-500">
            Drag & drop atau klik untuk memilih file PDF
          </p>
          <p className="text-xs text-gray-600 mt-2">
            PDF akan diproses menggunakan Gemini AI
          </p>
        </div>
      )}

      {/* Error/Success Messages */}
      {error && (
        <div className="p-3 bg-red-900/40 border border-red-500/50 rounded-lg text-red-300 text-sm flex items-start gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-900/40 border border-green-500/50 rounded-lg text-green-300 text-sm flex items-center gap-2">
          <span>{success}</span>
        </div>
      )}

      {/* Main Content: PDF Preview (left) + Data List (right) */}
      {pdfUrl && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: PDF Preview */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-300">
                📄 PDF Preview
              </h3>
              <button
                onClick={() => {
                  setRows([]);
                  setError("");
                  setSuccess("");
                  if (pdfUrl) {
                    URL.revokeObjectURL(pdfUrl);
                    setPdfUrl(null);
                  }
                }}
                className="text-xs text-gray-500 hover:text-yellow-400 transition-colors"
              >
                Upload PDF lain
              </button>
            </div>
            <div className="flex-1 min-h-[75vh]">
              <iframe
                src={pdfUrl}
                className="w-full h-full min-h-[75vh] border-0"
                title="PDF Preview"
              />
            </div>
          </div>

          {/* Right: Data List */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-300">
                📋 Hasil Gemini AI — {rows.length} entri
              </h3>
              <button
                onClick={() => setAddingManual(true)}
                className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg transition-colors"
              >
                + Tambah Manual
              </button>
            </div>

            <div className="flex-1 overflow-auto max-h-[65vh]">
              {/* Loading inside data panel */}
              {loading && (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="animate-spin w-10 h-10 border-3 border-yellow-500 border-t-transparent rounded-full mb-4" />
                  <p className="text-yellow-400 font-medium text-sm">{progress}</p>
                  <p className="text-xs text-gray-500 mt-1">Tunggu beberapa detik...</p>
                </div>
              )}

              {/* Manual Add Form */}
              {addingManual && (
                <div className="mx-4 mt-3 p-3 bg-gray-800/60 border border-gray-700 rounded-lg">
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    <div>
                      <label className="text-[10px] text-gray-400 block mb-1">
                        Tanggal
                      </label>
                      <input
                        type="date"
                        value={manualForm.tanggal}
                        onChange={(e) =>
                          setManualForm((p) => ({
                            ...p,
                            tanggal: e.target.value,
                          }))
                        }
                        className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-white text-xs focus:outline-none focus:border-yellow-500"
                      />
                    </div>
                    <div className="relative">
                      <label className="text-[10px] text-gray-400 block mb-1">
                        No Pol
                      </label>
                      <input
                        type="text"
                        value={manualForm.no_pol}
                        onFocus={() => setManualNoPolFocused(true)}
                        onBlur={() => setTimeout(() => setManualNoPolFocused(false), 150)}
                        onChange={(e) =>
                          setManualForm((p) => ({
                            ...p,
                            no_pol: e.target.value.toUpperCase(),
                          }))
                        }
                        placeholder="B 9615 SYX"
                        className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-white text-xs focus:outline-none focus:border-yellow-500"
                      />
                      {manualNoPolFocused && (() => {
                        const filtered = VALID_NO_POL.filter((p) =>
                          p.toLowerCase().includes(manualForm.no_pol.toLowerCase())
                        );
                        return filtered.length > 0 ? (
                          <div className="absolute z-20 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl max-h-32 overflow-y-auto">
                            {filtered.map((pol) => (
                              <button
                                key={pol}
                                type="button"
                                onMouseDown={() => {
                                  setManualForm((p) => ({ ...p, no_pol: pol }));
                                  setManualNoPolFocused(false);
                                }}
                                className="w-full text-left px-2 py-1.5 text-xs hover:bg-gray-700 text-gray-200 transition-colors"
                              >
                                {pol}
                              </button>
                            ))}
                          </div>
                        ) : null;
                      })()}
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 block mb-1">
                        Tonase (Ton)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={manualForm.jumlah_tonase}
                        onChange={(e) =>
                          setManualForm((p) => ({
                            ...p,
                            jumlah_tonase: e.target.value,
                          }))
                        }
                        placeholder="13.10"
                        className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-white text-xs focus:outline-none focus:border-yellow-500"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => setAddingManual(false)}
                      className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-1 rounded transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      onClick={addManualRow}
                      disabled={
                        !manualForm.tanggal ||
                        !manualForm.no_pol ||
                        !manualForm.jumlah_tonase
                      }
                      className="text-xs bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-medium px-3 py-1 rounded transition-colors disabled:opacity-50"
                    >
                      Tambah
                    </button>
                  </div>
                </div>
              )}

              {/* Data Rows */}
              {!loading && (
                <div className="divide-y divide-gray-800/60">
                  {sortedRows.map((row) => {
                    const flags = getRowFlags(row, rows);
                    const isEditing = editingId === row.id;
                    const hasIssue = flags.length > 0;

                    if (isEditing) {
                      return (
                        <div
                          key={row.id}
                          className="px-4 py-3 bg-yellow-500/5 border-l-2 border-yellow-500"
                        >
                          <div className="grid grid-cols-3 gap-2 mb-2">
                            <div>
                              <label className="text-[10px] text-gray-400 block mb-1">
                                Tanggal
                              </label>
                              <input
                                type="date"
                                value={editForm.tanggal}
                                onChange={(e) =>
                                  setEditForm((p) => ({
                                    ...p,
                                    tanggal: e.target.value,
                                  }))
                                }
                                className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white text-xs focus:outline-none focus:border-yellow-500"
                              />
                            </div>
                            <div className="relative">
                              <label className="text-[10px] text-gray-400 block mb-1">
                                No Pol
                              </label>
                              <input
                                type="text"
                                value={editForm.no_pol}
                                onFocus={() => setEditNoPolFocused(true)}
                                onBlur={() => setTimeout(() => setEditNoPolFocused(false), 150)}
                                onChange={(e) =>
                                  setEditForm((p) => ({
                                    ...p,
                                    no_pol: e.target.value.toUpperCase(),
                                  }))
                                }
                                className={`w-full bg-gray-800 border rounded px-2 py-1 text-white text-xs focus:outline-none ${
                                  editForm.no_pol &&
                                  !VALID_NO_POL.includes(editForm.no_pol)
                                    ? "border-orange-500"
                                    : "border-gray-600 focus:border-yellow-500"
                                }`}
                              />
                              {editNoPolFocused && (() => {
                                const filtered = VALID_NO_POL.filter((p) =>
                                  p.toLowerCase().includes(editForm.no_pol.toLowerCase())
                                );
                                return filtered.length > 0 ? (
                                  <div className="absolute z-20 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl max-h-32 overflow-y-auto">
                                    {filtered.map((pol) => (
                                      <button
                                        key={pol}
                                        type="button"
                                        onMouseDown={() => {
                                          setEditForm((p) => ({ ...p, no_pol: pol }));
                                          setEditNoPolFocused(false);
                                        }}
                                        className="w-full text-left px-2 py-1.5 text-xs hover:bg-gray-700 text-gray-200 transition-colors"
                                      >
                                        {pol}
                                      </button>
                                    ))}
                                  </div>
                                ) : null;
                              })()}
                            </div>
                            <div>
                              <label className="text-[10px] text-gray-400 block mb-1">
                                Tonase (Ton)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                value={editForm.jumlah_tonase}
                                onChange={(e) =>
                                  setEditForm((p) => ({
                                    ...p,
                                    jumlah_tonase: e.target.value,
                                  }))
                                }
                                className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white text-xs focus:outline-none focus:border-yellow-500"
                              />
                            </div>
                          </div>
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => setEditingId(null)}
                              className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded transition-colors"
                            >
                              Batal
                            </button>
                            <button
                              onClick={saveEdit}
                              className="text-xs bg-green-600 hover:bg-green-500 text-white px-2 py-1 rounded transition-colors"
                            >
                              Simpan
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={row.id}
                        className={`px-4 py-3 hover:bg-gray-800/40 transition-colors ${
                          hasIssue
                            ? "border-l-2 border-red-500/70 bg-red-900/10"
                            : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-semibold text-yellow-400 text-sm">
                                {row.no_pol}
                              </span>
                              {flags.includes("unregistered") && (
                                <span className="text-[10px] bg-orange-500/20 text-orange-400 border border-orange-500/30 px-1.5 py-0.5 rounded-full">
                                  belum terdaftar
                                </span>
                              )}
                              {(flags.includes("duplicate_in_list") ||
                                flags.includes("duplicate_in_db")) && (
                                <span className="text-[10px] bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded-full">
                                  duplikat tanggal
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 mt-1 text-xs text-gray-400">
                              <span>
                                {new Date(row.tanggal).toLocaleDateString("id-ID", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                              <span>{row.jumlah_tonase} Ton</span>
                              <span>{row.jumlah_ritase} rit</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => startEdit(row)}
                              className="text-xs text-gray-500 hover:text-yellow-400 transition-colors p-1 rounded hover:bg-yellow-900/20"
                              title="Edit"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(row.id)}
                              className="text-xs text-gray-500 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-900/20"
                              title="Hapus"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {rows.length === 0 && !loading && (
                    <div className="text-center py-8 text-gray-500">
                      <p className="text-2xl mb-2">📭</p>
                      <p className="text-sm">Tidak ada data</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Add All Button */}
            {rows.length > 0 && (
              <div className="px-4 py-3 border-t border-gray-800 bg-gray-900">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs text-gray-400">
                    {rows.filter((r) => getRowFlags(r, rows).length > 0).length >
                      0 && (
                      <span className="text-orange-400">
                        {
                          rows.filter((r) => getRowFlags(r, rows).length > 0)
                            .length
                        }{" "}
                        entri perlu dicek
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">
                    {rows.length} entri total
                  </span>
                </div>
                <button
                  onClick={handleAddAll}
                  disabled={submitting || rows.length === 0}
                  className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-700 disabled:text-gray-500 text-gray-900 font-bold py-3 rounded-lg transition-colors"
                >
                  {submitting
                    ? "Menyimpan..."
                    : `Simpan ${rows.length} Data`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
