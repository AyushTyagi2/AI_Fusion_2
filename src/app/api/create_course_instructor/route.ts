import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { courseCode, instructorId } = await req.json();

    if (!courseCode || !instructorId) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    // 1️⃣ Get course
    const course = await queryWithTimeout(
      `SELECT id FROM courses WHERE code = $1 AND is_deleted = FALSE`,
      [courseCode]
    );

    if (course.rowCount === 0) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const courseId = course.rows[0].id;

    // 2️⃣ Create offering
    const offering = await queryWithTimeout(
      `
      INSERT INTO course_offerings
        (acad_session, course_id, status, slot, section, dept_name, created_by)
      VALUES
        ('2023-24', $1, 'AC', 'A1', 'A', 'CSE', $2)
      RETURNING id
      `,
      [courseId, instructorId]
    );

    const offeringId = offering.rows[0].id;

    // 3️⃣ Attach instructor
    await queryWithTimeout(
      `
      INSERT INTO course_instructors
        (offering_id, instructor_id, is_coordinator, workload_percentage, created_by)
      SELECT
        $1, u.id, TRUE, 100, $2
      FROM users u
      WHERE u.login_id = $2
      `,
      [offeringId, instructorId]
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to offer course" },
      { status: 500 }
    );
  }
}
