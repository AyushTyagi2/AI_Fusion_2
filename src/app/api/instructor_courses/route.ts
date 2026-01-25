import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const instructorId = searchParams.get("instructorId");
    const upperinstrid = instructorId?.toUpperCase();
    if (!instructorId) {
      return NextResponse.json(
        { error: "instructorId is required" },
        { status: 400 }
      );
    }

    const result = await queryWithTimeout(
      `
      SELECT
          c.id,
          c.code,
          c.title AS name,
          c.credits,
          cc.category AS type,
          co.acad_session AS semester,
          co.dept_name AS department,
          c.objectives AS description
      FROM users u
      JOIN course_instructors ci
        ON ci.instructor_id = u.id AND ci.is_deleted = FALSE
      JOIN course_offerings co
        ON co.id = ci.offering_id AND co.is_deleted = FALSE
      JOIN courses c
        ON c.id = co.course_id AND c.is_deleted = FALSE
      LEFT JOIN course_categories cc
        ON cc.offering_id = co.id AND cc.is_deleted = FALSE
      WHERE u.login_id = $1
      ORDER BY c.code
      `,
      [upperinstrid]
    );

    return NextResponse.json(result.rows);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch instructor courses" },
      { status: 500 }
    );
  }
}
