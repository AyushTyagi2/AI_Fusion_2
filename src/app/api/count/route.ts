import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET() {
  try {
    const result = await queryWithTimeout(`
      SELECT
        COUNT(*) FILTER (WHERE role = 'STU')  AS students,
        COUNT(*) FILTER (WHERE role = 'FAC')  AS instructors,
        COUNT(*) FILTER (WHERE role = 'ADM')  AS admins,
        COUNT(*)                             AS total_users
      FROM users;
    `);

    return NextResponse.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
