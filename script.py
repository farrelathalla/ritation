from google import genai
from google.genai import types
import json
import time

# 1. Masukkan API Key kamu di sini
API_KEY = "AIzaSyAuqntxEXa4Y17h86RLSphlq67VLaRpN1k"

# 2. Inisialisasi Client Baru (Format SDK terbaru)
client = genai.Client(api_key=API_KEY)

def extract_ritase_with_gemini(pdf_path):
    print(f"Mengunggah dokumen {pdf_path} ke Gemini API...")
    
    try:
        # Mengunggah file menggunakan format SDK baru
        uploaded_file = client.files.upload(file=pdf_path)
        print(f"File berhasil diunggah. URI: {uploaded_file.uri}")
        time.sleep(3) # Memberikan jeda agar AI Google selesai membaca file
    except Exception as e:
        print(f"Gagal mengunggah file: {e}")
        return None

    prompt = """
    Kamu adalah sistem ekstraksi data presisi tinggi. Tugasmu adalah membaca tabel "LAPORAN PENGANGKUTAN BATU BARA" dari dokumen PDF ini (biasanya ada di halaman 3).

    Aturan Ekstraksi:
    1. Ambil setiap baris data kendaraan dari tabel tersebut.
    2. Format kembalian HARUS berupa array of JSON objects.
    3. Setiap object harus memiliki key berikut (perhatikan tipe datanya):
       - "Tanggal": (string) Ambil dari kolom "TGL MUAT" (Contoh: "10-Mar-26").
       - "No_Polisi": (string) Ambil dari kolom "NO POL". Koreksi jika terbaca "8" di awal, ubah menjadi huruf "B" (Contoh: "B 9435 SYX"). Hilangkan titik jika ada.
       - "Ritase": (integer) Selalu bernilai angka 1.
       - "Tonase": (string) Ambil dari kolom "NETTO". Konversi format ribuan PDF (misal "13.100") menjadi format desimal (misal "13.10").

    Berikan HANYA array JSON mentah. Jangan tambahkan teks pengantar, penutup, atau format markdown.
    """

    print("Menganalisis dokumen secara visual dan mengekstrak tabel (tunggu beberapa detik)...")
    
    try:
        # 3. Memanggil model generasi terbaru (Gemini 2.5 Flash / 3 Flash)
        response = client.models.generate_content(
            model="gemini-2.5-flash", # Menggunakan model versi terbaru
            contents=[uploaded_file, prompt],
            config=types.GenerateContentConfig(
                # Memaksa output menjadi JSON yang bersih (Format SDK baru)
                response_mime_type="application/json"
            )
        )
        
        # 4. Hapus file dari server Google demi keamanan (Best Practice)
        client.files.delete(name=uploaded_file.name)
        
        # Parse text menjadi dictionary/list Python
        result_json = json.loads(response.text)
        return result_json

    except Exception as e:
        print(f"Terjadi kesalahan saat memproses dengan Gemini: {e}")
        return None

# === CARA MENGGUNAKAN ===
if __name__ == "__main__":
    file_pdf = "Inv 27 260312.pdf" # Pastikan file PDF ada di folder yang sama
    hasil = extract_ritase_with_gemini(file_pdf)
    
    if hasil:
        print(f"\n✅ Berhasil mengekstrak {len(hasil)} baris ritase!\n")
        # Cetak dengan format JSON yang rapi
        print(json.dumps(hasil, indent=4))