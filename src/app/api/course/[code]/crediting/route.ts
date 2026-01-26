// import { NextResponse } from "next/server";
// import { queryWithTimeout } from "@/lib/db";

// /**
//  * GET all crediting rules for a course
//  */
// export async function GET(
//   req: Request,
//   context: { params: Promise<{ code: string }> }
// ) {
//   const { code } = await context.params;
//   const courseCode = decodeURIComponent(code);

//   try {
//     // 1) Find course id
//     const courseResult = await queryWithTimeout(
//       `
//       SELECT id
//       FROM courses
//       WHERE UPPER(code) = UPPER($1)
//         AND is_deleted = FALSE
//       `,
//       [courseCode]
//     );

//     if (courseResult.rowCount === 0) {
//       return NextResponse.json({ error: "Course not found" }, { status: 404 });
//     }

//     const courseId = courseResult.rows[0].id;

//     // 2) Fetch crediting rules
//     const creditingResult = await queryWithTimeout(
//       `
//       SELECT id, degree, department, category, entry_year
//       FROM course_crediting_rules
//       WHERE course_id = $1
//         AND is_deleted = FALSE
//       ORDER BY degree, department, entry_year, category
//       `,
//       [courseId]
//     );

//     return NextResponse.json({
//       crediting: creditingResult.rows.map((r) => ({
//         id: r.id,
//         degree: r.degree,
//         department: r.department,
//         category: r.category,
//         entryYear: String(r.entry_year),
//       })),
//     });
//   } catch (err) {
//     console.error("Failed to fetch crediting rules:", err);
//     return NextResponse.json(
//       { error: "Failed to fetch crediting rules" },
//       { status: 500 }
//     );
//   }
// }

// /**
//  * POST add a new crediting rule
//  */
// export async function POST(
//   req: Request,
//   context: { params: Promise<{ code: string }> }
// ) {
//   const { code } = await context.params;
//   const courseCode = decodeURIComponent(code);

//   try {
//     const body = await req.json();
//     const { degree, department, category, entryYear } = body;

//     if (!degree || !department || !category || !entryYear) {
//       return NextResponse.json(
//         { error: "degree, department, category, entryYear are required" },
//         { status: 400 }
//       );
//     }

//     // 1) Find course id
//     const courseResult = await queryWithTimeout(
//       `
//       SELECT id
//       FROM courses
//       WHERE UPPER(code) = UPPER($1)
//         AND is_deleted = FALSE
//       `,
//       [courseCode]
//     );

//     if (courseResult.rowCount === 0) {
//       return NextResponse.json({ error: "Course not found" }, { status: 404 });
//     }

//     const courseId = courseResult.rows[0].id;

//     // 2) Insert rule
//     const insertResult = await queryWithTimeout(
//       `
//       INSERT INTO course_crediting_rules
//         (course_id, degree, department, category, entry_year, is_deleted)
//       VALUES
//         ($1, $2, $3, $4, $5, FALSE)
//       RETURNING id
//       `,
//       [courseId, degree, department, category, entryYear]
//     );

//     return NextResponse.json(
//       { message: "Crediting rule added", id: insertResult.rows[0].id },
//       { status: 201 }
//     );
//   } catch (err) {
//     console.error("Failed to add crediting rule:", err);
//     return NextResponse.json(
//       { error: "Failed to add crediting rule" },
//       { status: 500 }
//     );
//   }
// }

// /**
//  * DELETE a crediting rule (soft delete)
//  */
// export async function DELETE(req: Request) {
//   try {
//     const body = await req.json();
//     const { id } = body;

//     if (!id) {
//       return NextResponse.json({ error: "id is required" }, { status: 400 });
//     }

//     await queryWithTimeout(
//       `
//       UPDATE course_crediting_rules
//       SET is_deleted = TRUE
//       WHERE id = $1
//       `,
//       [id]
//     );

//     return NextResponse.json({ message: "Crediting rule deleted" });
//   } catch (err) {
//     console.error("Failed to delete crediting rule:", err);
//     return NextResponse.json(
//       { error: "Failed to delete crediting rule" },
//       { status: 500 }
//     );
//   }
// }
