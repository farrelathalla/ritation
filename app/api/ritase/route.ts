import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tanggal, no_pol, jumlah_ritase, jumlah_tonase } = body;

    if (!tanggal || !no_pol || !jumlah_ritase || !jumlah_tonase) {
      return NextResponse.json(
        { error: "Semua field wajib diisi" },
        { status: 400 },
      );
    }

    // Check for existing records with same no_pol + tanggal
    const dupeCheck = await pool.query(
      `SELECT COUNT(*) as cnt FROM ritase WHERE no_pol = $1 AND tanggal = $2`,
      [no_pol, tanggal],
    );
    const hasDuplicate = parseInt(dupeCheck.rows[0].cnt) > 0;

    const result = await pool.query(
      `INSERT INTO ritase (tanggal, no_pol, jumlah_ritase, jumlah_tonase)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [tanggal, no_pol, jumlah_ritase, jumlah_tonase],
    );

    return NextResponse.json(
      { data: result.rows[0], duplicate_warning: hasDuplicate },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal menyimpan data" },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month"); // e.g. "2026-01"
    const no_pol = searchParams.get("no_pol");
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    let whereClause = "WHERE 1=1";
    const params: (string | number)[] = [];
    let idx = 1;

    if (month) {
      whereClause += ` AND TO_CHAR(tanggal, 'YYYY-MM') = $${idx++}`;
      params.push(month);
    }

    if (no_pol) {
      whereClause += ` AND no_pol = $${idx++}`;
      params.push(no_pol);
    }

    if (from) {
      whereClause += ` AND tanggal >= $${idx++}`;
      params.push(from);
    }

    if (to) {
      whereClause += ` AND tanggal <= $${idx++}`;
      params.push(to);
    }

    // Summary by no_pol
    const summaryResult = await pool.query(
      `SELECT
         no_pol,
         COUNT(*) as jumlah_record,
         SUM(jumlah_ritase) as total_ritase,
         SUM(jumlah_tonase) as total_tonase,
         ROUND(AVG(jumlah_tonase / NULLIF(jumlah_ritase, 0)), 2) as avg_tonase_per_rit
       FROM ritase
       ${whereClause}
       GROUP BY no_pol
       ORDER BY no_pol`,
      params,
    );

    // Summary by month (MTD)
    const mtdResult = await pool.query(
      `SELECT
         TO_CHAR(tanggal, 'YYYY-MM') as month,
         TO_CHAR(tanggal, 'Mon YYYY') as month_label,
         no_pol,
         SUM(jumlah_ritase) as total_ritase,
         SUM(jumlah_tonase) as total_tonase,
         ROUND(AVG(jumlah_tonase / NULLIF(jumlah_ritase, 0)), 2) as avg_tonase_per_rit
       FROM ritase
       ${whereClause}
       GROUP BY TO_CHAR(tanggal, 'YYYY-MM'), TO_CHAR(tanggal, 'Mon YYYY'), no_pol
       ORDER BY month, no_pol`,
      params,
    );

    // Raw records
    const rawResult = await pool.query(
      `SELECT * FROM ritase ${whereClause} ORDER BY tanggal DESC, no_pol`,
      params,
    );

    return NextResponse.json({
      summary: summaryResult.rows,
      mtd: mtdResult.rows,
      records: rawResult.rows,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal mengambil data" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id)
      return NextResponse.json({ error: "ID diperlukan" }, { status: 400 });
    await pool.query("DELETE FROM ritase WHERE id = $1", [id]);
    return NextResponse.json({ message: "Data berhasil dihapus" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal menghapus data" },
      { status: 500 },
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, tanggal, no_pol, jumlah_ritase, jumlah_tonase } = body;

    if (
      !id ||
      !tanggal ||
      !no_pol ||
      jumlah_ritase == null ||
      jumlah_tonase == null
    ) {
      return NextResponse.json(
        { error: "Semua field wajib diisi" },
        { status: 400 },
      );
    }

    const result = await pool.query(
      `UPDATE ritase SET tanggal = $1, no_pol = $2, jumlah_ritase = $3, jumlah_tonase = $4
       WHERE id = $5 RETURNING *`,
      [tanggal, no_pol, jumlah_ritase, jumlah_tonase, id],
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "Data tidak ditemukan" },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal mengupdate data" },
      { status: 500 },
    );
  }
}
