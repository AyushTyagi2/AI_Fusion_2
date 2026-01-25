import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: { code: string } }
) {
  const courseCode = params.code;

  try {
    /* 🔹 Course + Offering details */
    const courseResult = await queryWithTimeout(
      `
      SELECT
        c.id,
        c.code,
        c.title AS name,
        c.credits,
        c.status AS type,
        c.objectives AS description,

        co.acad_session AS session,
        co.section,
        co.slot,
        co.dept_name AS offering_department
      FROM courses c
      LEFT JOIN course_offerings co
        ON co.course_id = c.id
       AND co.is_deleted = FALSE
      WHERE c.code = $1
        AND c.is_deleted = FALSE
      `,
      [courseCode]
    );

    if (courseResult.rowCount === 0) {
      return NextResponse.json(
        { error: "Course not found" },
        { status: 404 }
      );
    }

    const course = courseResult.rows[0];

    /* 🔹 Crediting categorization */
    const creditingResult = await queryWithTimeout(
      `
      SELECT
        degree,
        dept_name AS department,
        category,
        entry_year AS "entryYear"
      FROM course_crediting
      WHERE course_id = $1
        AND is_deleted = FALSE
      `,
      [course.id]
    );

    /* 🔹 Final response (frontend-friendly) */
   return NextResponse.json({
  id: course.id,
  code: course.code,
  name: course.name,
  credits: course.credits,
  description: course.description,

  offeringDepartment: course.offering_department,
  session: course.session,
  section: course.section,
  slot: course.slot,

  status: course.type, // <-- UI expects this

  // 🔹 TEMP (until normalized tables exist)
  departments: [course.offering_department],
  sections: course.section ? [course.section] : [],

  crediting: creditingResult.rows,
});

  } catch (error) {
    console.error("Failed to fetch course details:", error);
    return NextResponse.json(
      { error: "Failed to fetch course details" },
      { status: 500 }
    );
  }
}
