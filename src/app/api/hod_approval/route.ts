import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET() {
  try {
    const result = await queryWithTimeout(`
      SELECT
        co.id,
        c.code,
        c.title AS name,
        c.credits,
        cc.category,
        co.acad_session,
        co.dept_name,
        c.objectives,
        u.login_id AS instructor
      FROM course_offerings co
      JOIN courses c ON c.id = co.course_id
      JOIN course_instructors ci ON ci.offering_id = co.id AND ci.is_deleted = FALSE
      JOIN users u ON u.id = ci.instructor_id
      LEFT JOIN course_categories cc ON cc.offering_id = co.id AND cc.is_deleted = FALSE
      WHERE
        co.is_deleted = FALSE
        AND co.is_hod_approved = FALSE
      ORDER BY co.created_at;
    `);

    return NextResponse.json(result.rows);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch pending approvals" }, { status: 500 });
  }
}
