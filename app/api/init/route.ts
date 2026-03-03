import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ritase (
        id SERIAL PRIMARY KEY,
        tanggal DATE NOT NULL,
        no_pol VARCHAR(20) NOT NULL,
        jumlah_ritase INTEGER NOT NULL,
        jumlah_tonase NUMERIC(10,2) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    return NextResponse.json({ message: "Table initialized successfully" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to initialize table" },
      { status: 500 }
    );
  }
}
