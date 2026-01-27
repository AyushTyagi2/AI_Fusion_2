import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");

    if (!studentId) {
      return NextResponse.json(
        { error: "studentId required" },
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
        c.status AS type,
        co.acad_session AS semester,
        co.dept_name AS department,
        c.objectives AS description,

        EXISTS (
          SELECT 1
          FROM users stu
          JOIN person p ON p.org_id = stu.login_id
          WHERE stu.login_id = $1
            AND (co.enrollment_criteria -> 'allowedBranches') ? p.dept_name
            AND (co.enrollment_criteria -> 'allowedEntryYears') ? p.year_of_entry::text
        ) AS eligible

      FROM courses c
      JOIN course_offerings co
        ON co.course_id = c.id
       AND co.is_deleted = FALSE
       AND co.is_hod_approved = TRUE
      WHERE c.is_deleted = FALSE
      ORDER BY c.code;
      `,
      [studentId]
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}
