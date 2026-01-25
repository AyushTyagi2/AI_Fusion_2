import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET(req: Request) {
  // [DEBUG] Log start of request
  console.log("--- GET Request Started: Instructor Enrollment List ---");

  try {
    const { searchParams } = new URL(req.url);

    const raw = searchParams.get("instructorId");
    // [DEBUG] Log raw input
    console.log("Raw 'instructorId' from params:", raw);

    const instructorId = raw
      ? raw.slice(0, raw.indexOf("@") === -1 ? raw.length : raw.indexOf("@"))
      : null;

    // [DEBUG] Log normalized ID to verify email slicing logic
    console.log("Normalized instructorId:", instructorId);

    if (!instructorId) {
      console.warn("Validation Failed: instructorId is missing/null");
      return NextResponse.json(
        { error: "instructorId is required" },
        { status: 400 }
      );
    }

    const sqlQuery = `
      SELECT 
          ce.id                      AS "enrollmentId",
          stu.login_id               AS "studentId",
          CONCAT(stu.first_name, ' ', stu.last_name) AS "studentName",
          c.code                     AS "courseCode",
          c.title                    AS "courseName",
          co.acad_session            AS "semester",
          ce.enrolled_at::date       AS "enrollmentDate",
          ce.enrollment_type         AS "enrollmentType",
          ce.enrollment_status       AS "status"
      FROM course_instructors ci
      JOIN users ins
        ON ins.id = ci.instructor_id
      JOIN course_offerings co
        ON co.id = ci.offering_id
      JOIN courses c
        ON c.id = co.course_id
      JOIN course_enrollments ce
        ON ce.course_offering_id = co.id
      JOIN users stu
        ON stu.id = ce.student_id
      WHERE
          ins.login_id = $1
          AND ce.enrollment_type = 'INSAPPROVAL'
          AND ce.is_deleted = FALSE
          AND ci.is_deleted = FALSE
          AND co.is_deleted = FALSE
      ORDER BY ce.enrolled_at DESC;
    `;

    // [DEBUG] Log before database call
    console.log("Executing DB Query with params:", [instructorId]);

    const result = await queryWithTimeout(sqlQuery, [instructorId.toUpperCase()]);

    // [DEBUG] Log query result summary
    console.log(`DB Query complete. Rows fetched: ${result.rows?.length || 0}`);

    return NextResponse.json(result.rows);
  } catch (err: any) {
    // [DEBUG] Log full error details
    console.error("Error inside GET handler:", err);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}