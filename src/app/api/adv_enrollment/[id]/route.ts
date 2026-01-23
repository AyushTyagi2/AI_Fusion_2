import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET(req: Request) {
  try {
    console.log("=== START OF REQUEST ===");
    console.log("Full URL:", req.url);
    
    const { searchParams } = new URL(req.url);
    console.log("All search params:", Object.fromEntries(searchParams.entries()));

    const raw = searchParams.get("advisorId");
    console.log("Raw advisorId from params:", raw);
    
    const advisorId = raw
      ? raw.slice(0, raw.indexOf("@") === -1 ? raw.length : raw.indexOf("@"))
      : null;
    console.log("Normalized advisorId:", advisorId);

    if (!advisorId) {
      console.log("ERROR: advisorId is missing or null");
      return NextResponse.json(
        { error: "advisorId is required" },
        { status: 400 }
      );
    }

    console.log("About to execute query with advisorId:", advisorId);

    const result = await queryWithTimeout(
      `
SELECT
    ce.id                          AS "enrollmentId",
    stu.login_id                   AS "studentId",
    CONCAT(stu.first_name, ' ', stu.last_name) AS "studentName",
    c.code                         AS "courseCode",
    c.title                        AS "courseName",
    co.acad_session                AS "semester",
    ce.enrolled_at::date           AS "enrollmentDate",
    ce.enrollment_type             AS "enrollmentType",
    ce.enrollment_status           AS "status"
FROM course_enrollments ce
JOIN users stu
  ON stu.id = ce.student_id
JOIN person p
  ON p.id = stu.person_id
JOIN batch_advisors ba
  ON ba.year_of_entry = p.year_of_entry
 AND ba.is_active = TRUE
JOIN users fa
  ON fa.id = ba.user_id
JOIN course_offerings co
  ON co.id = ce.course_offering_id
JOIN courses c
  ON c.id = co.course_id
WHERE
    fa.login_id = $1
    AND ce.enrollment_type = 'FADVAPPROVAL'
    AND ce.is_deleted = FALSE
    AND co.is_deleted = FALSE
ORDER BY ce.enrolled_at DESC;
      `,
      [advisorId]
    );

    console.log("Query executed successfully");
    console.log("Number of rows returned:", result.rows.length);
    console.log("First 3 rows:", JSON.stringify(result.rows.slice(0, 3), null, 2));
    console.log("=== END OF REQUEST ===");

    return NextResponse.json(result.rows);
  } catch (err: any) {
    console.error("=== ERROR IN REQUEST ===");
    console.error("Error message:", err.message);
    console.error("Error stack:", err.stack);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}