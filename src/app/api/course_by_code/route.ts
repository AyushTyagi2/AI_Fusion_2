import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code");

    if (!code) {
      return NextResponse.json({ error: "code required" }, { status: 400 });
    }

    const result = await queryWithTimeout(
      `
      SELECT
        id,
        code,
        ltp,
        title AS name,
        credits,
        objectives AS description
      FROM courses
      WHERE code = $1
        AND is_deleted = FALSE
      `,
      [code]
    );

    if (result.rowCount === 0) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch course" }, { status: 500 });
  }
}