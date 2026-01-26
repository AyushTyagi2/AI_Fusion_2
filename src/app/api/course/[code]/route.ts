import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const courseCode = decodeURIComponent(code);

  try {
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
      WHERE UPPER(c.code) = UPPER($1)
        AND c.is_deleted = FALSE
      `,
      [courseCode]
    );

    if (courseResult.rowCount === 0) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const course = courseResult.rows[0];

//     const creditingResult = await queryWithTimeout(
//   `
//   SELECT degree, department, category, entry_year
//   FROM course_crediting_rules
//   WHERE course_id = $1
//     AND is_deleted = FALSE
//   ORDER BY degree, department, entry_year, category
//   `,
//   [course.id]
// );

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

      status: course.type,

      departments: course.offering_department ? [course.offering_department] : [],
      sections: course.section ? [course.section] : [],
        // crediting: creditingResult.rows.map((r) => ({
        // degree: r.degree,
        // department: r.department,
        // category: r.category,
        // entryYear: String(r.entry_year),
        // })),
    });
  } catch (error) {
    console.error("Failed to fetch course offering details:", error);
    return NextResponse.json(
      { error: "Failed to fetch course offering details" },
      { status: 500 }
    );
  }
}


