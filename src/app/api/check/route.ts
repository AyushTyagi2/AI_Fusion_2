import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function POST(req: Request) {
  const { studentId, courseCode } = await req.json();

  if (!studentId || !courseCode) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  // 1️⃣ Get student
  const student = await queryWithTimeout(
    `SELECT id FROM users WHERE login_id = $1`,
    [studentId]
  );

  if (student.rowCount === 0)
    return NextResponse.json({ allowed: false, reason: "Student not found" });

  const studentDbId = student.rows[0].id;

  // 2️⃣ Get current course offering
  const offering = await queryWithTimeout(
    `
    SELECT 
      co.id,
      co.max_enrollment,
      co.current_enrollment,
      co.is_hod_approved,
      c.prerequisites
    FROM courses c
    JOIN course_offerings co ON co.course_id = c.id
    WHERE c.code = $1
      AND co.is_deleted = FALSE
    `,
    [courseCode]
  );

  if (offering.rowCount === 0)
    return NextResponse.json({ allowed: false, reason: "Course not offered" });

  const off = offering.rows[0];

  if (!off.is_hod_approved)
    return NextResponse.json({ allowed: false, reason: "Not approved by HOD" });

  if (off.current_enrollment >= off.max_enrollment)
    return NextResponse.json({ allowed: false, reason: "Course full" });

  // 3️⃣ Already enrolled?
  const already = await queryWithTimeout(
    `
    SELECT 1 FROM course_enrollments
    WHERE course_offering_id = $1
      AND student_id = $2
      AND enrollment_status = 'ACTIVE'
    `,
    [off.id, studentDbId]
  );

  if (already.rowCount > 0)
    return NextResponse.json({ allowed: false, reason: "Already enrolled" });

  // 4️⃣ Prerequisite check
  if (off.prerequisites) {
    const prereq = off.prerequisites.split(",").map(s => s.trim());

    const passed = await queryWithTimeout(
      `
      SELECT c.code
      FROM course_enrollments ce
      JOIN course_offerings co ON co.id = ce.course_offering_id
      JOIN courses c ON c.id = co.course_id
      WHERE ce.student_id = $1
        AND ce.enrollment_status = 'COMPLETED'
      `,
      [studentDbId]
    );

    const passedCodes = passed.rows.map(r => r.code);

    const missing = prereq.filter(p => !passedCodes.includes(p));
    if (missing.length > 0)
      return NextResponse.json({
        allowed: false,
        reason: `Missing prerequisites: ${missing.join(", ")}`
      });
  }

  return NextResponse.json({ allowed: true });
}
