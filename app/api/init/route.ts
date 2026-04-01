import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { SEED_NO_POL } from "@/lib/noPol";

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

    await pool.query(`
      CREATE TABLE IF NOT EXISTS no_pol (
        id SERIAL PRIMARY KEY,
        no_pol VARCHAR(20) NOT NULL UNIQUE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    // Seed no_pol table if empty
    const { rows } = await pool.query("SELECT COUNT(*) as cnt FROM no_pol");
    if (parseInt(rows[0].cnt) === 0) {
      const values = SEED_NO_POL.map((_, i) => `($${i + 1})`).join(", ");
      await pool.query(
        `INSERT INTO no_pol (no_pol) VALUES ${values} ON CONFLICT DO NOTHING`,
        SEED_NO_POL,
      );
    }

    return NextResponse.json({ message: "Tables initialized successfully" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to initialize tables" },
      { status: 500 },
    );
  }
}
