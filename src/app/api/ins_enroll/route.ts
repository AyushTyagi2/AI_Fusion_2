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
        u.id                  AS student_id,
        u.name                AS name,
        u.entry_number        AS entry_number,
        ce.enrollment_status  AS status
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
      ORDER BY u.entry_number
      `,
      [courseCode]
    );

    return NextResponse.json({
      students: students.rows,
    });
  } catch (err) {
    console.error("Failed to fetch enrollments", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
