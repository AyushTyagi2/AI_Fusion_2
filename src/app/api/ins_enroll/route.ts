import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const courseCode = searchParams.get("course_code");

    if (!courseCode) {
      return NextResponse.json(
        { error: "course_code is required" },
        { status: 400 }
      );
    }

    const students = await db.query(
      `
      SELECT
        u.id AS student_id,
        CONCAT_WS(' ', u.first_name, u.last_name) AS name,
        u.login_id AS entry_number,
        ce.enrollment_status AS status
      FROM course_enrollments ce
      JOIN course_offerings co
        ON co.id = ce.course_offering_id
      JOIN courses c
        ON c.id = co.course_id
      JOIN users u
        ON u.id = ce.student_id
      WHERE
        c.code = $1
        AND ce.enrollment_type = 'REGULAR'
        AND ce.enrollment_status = 'ACTIVE'
        AND ce.is_deleted = FALSE
        AND co.is_deleted = FALSE
        AND c.is_deleted = FALSE
      ORDER BY u.login_id
      `,
      [courseCode]
    );

    return NextResponse.json({
      students: students.rows,
    });
  } catch (err: any) {
    console.error("Failed to fetch enrollments");
    console.error(err.message);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
