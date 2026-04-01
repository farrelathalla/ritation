import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY tidak dikonfigurasi" },
        { status: 500 },
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json(
        { error: "File PDF diperlukan" },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
    Kamu adalah sistem ekstraksi data presisi tinggi. Tugasmu adalah membaca tabel "LAPORAN PENGANGKUTAN BATU BARA" dari dokumen PDF ini (biasanya ada di halaman terakhir).

    Aturan Ekstraksi:
    1. Ambil setiap baris data kendaraan dari tabel tersebut.
    2. Format kembalian HARUS berupa array of JSON objects.
    3. Setiap object harus memiliki key berikut (perhatikan tipe datanya):
       - "tanggal": (string) Ambil dari kolom "TGL MUAT" dalam format YYYY-MM-DD (Contoh: "2026-03-10").
       - "no_pol": (string) Ambil dari kolom "NO POL". Koreksi jika terbaca "8" di awal, ubah menjadi huruf "B" (Contoh: "B 9435 SYX"). Hilangkan titik jika ada.
       - "jumlah_ritase": (integer) Selalu bernilai angka 1.
       - "jumlah_tonase": (number) Ambil dari kolom "NETTO". Nilai di tabel menggunakan titik sebagai pemisah ribuan (misal "13.100" = 13100 kg). Konversi ke Ton dengan membagi 1000, sehingga "13.100" menjadi 13.10, "12.880" menjadi 12.88, dst.

    Berikan HANYA array JSON mentah. Jangan tambahkan teks pengantar, penutup, atau format markdown.
    `;

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: "application/pdf",
          data: base64Data,
        },
      },
      prompt,
    ]);

    const responseText = result.response.text();

    // Clean up response - remove markdown code fences if present
    let cleaned = responseText.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }

    const rows = JSON.parse(cleaned);

    if (!Array.isArray(rows)) {
      return NextResponse.json(
        { error: "Format respons Gemini tidak valid" },
        { status: 500 },
      );
    }

    // Validate and normalize each row
    const normalized = rows.map(
      (row: {
        tanggal: string;
        no_pol: string;
        jumlah_ritase: number;
        jumlah_tonase: number;
      }) => ({
        tanggal: row.tanggal,
        no_pol: row.no_pol,
        jumlah_ritase: row.jumlah_ritase ?? 1,
        jumlah_tonase:
          typeof row.jumlah_tonase === "number"
            ? parseFloat(row.jumlah_tonase.toFixed(2))
            : parseFloat(Number(row.jumlah_tonase).toFixed(2)),
      }),
    );

    return NextResponse.json({ rows: normalized });
  } catch (error) {
    console.error("OCR API error:", error);
    return NextResponse.json(
      { error: "Gagal memproses PDF dengan Gemini" },
      { status: 500 },
    );
  }
}
