  import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(req: Request) {
  const client = await pool.connect();

  try {
    let { 
      courseCode, 
      instructorId, 
      department, 
      semester, 
      slot, 
      section,
      additionalInstructor,
      enrollmentCriteria 

    } = await req.json();
    
    const insid = instructorId.toUpperCase();
    courseCode = courseCode?.trim().toUpperCase();

    if (!courseCode || !insid || !department || !semester || !slot) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await client.query("BEGIN");

    // 1️⃣ Get course
    const course = await client.query(
      `SELECT id FROM courses WHERE code = $1 AND is_deleted = FALSE`,
      [courseCode]
    );

    if (course.rowCount === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const courseId = course.rows[0].id;

    // 2️⃣ Create offering
    const offering = await client.query(
      `
      INSERT INTO course_offerings
        (acad_session, course_id, status, slot, section, dept_name, created_by, enrollment_criteria)
      VALUES
        ('2023-24', $1, 'AC', $2, $3, $4, $5,$6)
      RETURNING id
      `,
      [ courseId, slot, "A", department, insid, enrollmentCriteria]
    );

    const offeringId = offering.rows[0].id;

    // 3️⃣ Attach main instructor (as coordinator)
    const instructor = await client.query(
      `
      INSERT INTO course_instructors
        (offering_id, instructor_id, is_coordinator, workload_percentage, created_by)
      SELECT
        $1, u.id, TRUE, 100, $3
      FROM users u
      WHERE u.login_id = $2
      RETURNING id
      `,
      [offeringId, insid, insid]
    );

    if (instructor.rowCount === 0) {
      throw new Error("Instructor not found");
    }

    // 4️⃣ Attach additional instructor if provided
    if (additionalInstructor && additionalInstructor !== "none") {
      await client.query(
        `
        INSERT INTO course_instructors
          (offering_id, instructor_id, is_coordinator, workload_percentage, created_by)
        SELECT
          $1, u.id, FALSE, 50, $3
        FROM users u
        WHERE u.login_id = $2
        `,
        [offeringId, additionalInstructor, insid]
      );
    }

    await client.query("COMMIT");

    return NextResponse.json({ success: true, offeringId });

  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    return NextResponse.json(
      { error: "Failed to offer course" },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}