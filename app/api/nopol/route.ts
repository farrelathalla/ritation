import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  try {
    const { rows } = await pool.query(
      "SELECT no_pol FROM no_pol ORDER BY no_pol",
    );
    return NextResponse.json({ data: rows.map((r) => r.no_pol) });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal mengambil data no pol" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { no_pol } = await req.json();
    if (!no_pol || typeof no_pol !== "string" || !no_pol.trim()) {
      return NextResponse.json(
        { error: "No Pol wajib diisi" },
        { status: 400 },
      );
    }

    const formatted = no_pol.trim().toUpperCase();

    const existing = await pool.query(
      "SELECT id FROM no_pol WHERE no_pol = $1",
      [formatted],
    );
    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "No Pol sudah terdaftar" },
        { status: 409 },
      );
    }

    await pool.query("INSERT INTO no_pol (no_pol) VALUES ($1)", [formatted]);
    return NextResponse.json({ data: formatted }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal menambahkan no pol" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const no_pol = searchParams.get("no_pol");
    if (!no_pol) {
      return NextResponse.json(
        { error: "No Pol diperlukan" },
        { status: 400 },
      );
    }

    const result = await pool.query(
      "DELETE FROM no_pol WHERE no_pol = $1",
      [no_pol],
    );
    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "No Pol tidak ditemukan" },
        { status: 404 },
      );
    }

    return NextResponse.json({ message: "No Pol berhasil dihapus" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal menghapus no pol" },
      { status: 500 },
    );
  }
}
