import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { queryWithTimeout } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const {
      code,
      name,
      credits,
      type,
      semester,
      department,
      description,
      prerequisites,
    } = await req.json();

    // 1️⃣ Validate required fields
    if (!code || !name || !credits || !type || !semester || !department) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 2️⃣ Authenticate user
    const token = (await cookies()).get("auth")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyJWT(token);
    const userId = payload.sub;

    // 3️⃣ Verify user is advisor/admin
    const userResult = await queryWithTimeout(
      `SELECT role FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rowCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userRole = userResult.rows[0].role;
    if (!["advisor", "admin"].includes(userRole)) {
      return NextResponse.json(
        { error: "Only advisors and admins can create courses" },
        { status: 403 }
      );
    }

    // 4️⃣ Check if course code already exists
    const existingCourse = await queryWithTimeout(
      `SELECT id FROM courses WHERE code = $1`,
      [code.toUpperCase()]
    );

    if (existingCourse.rowCount > 0) {
      return NextResponse.json(
        { error: "Course code already exists" },
        { status: 409 }
      );
    }

    // 5️⃣ Insert course
    const courseResult = await queryWithTimeout(
      `INSERT INTO courses (
        code,
        name,
        credits,
        type,
        semester,
        department,
        description,
        prerequisites,
        status,
        created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'AC', $9)
      RETURNING id, code, name, credits;
      `,
      [
        code.toUpperCase(),    // $1
        name,                  // $2
        parseFloat(credits),   // $3
        type,                  // $4
        semester,              // $5
        department,            // $6
        description || null,   // $7
        prerequisites || null, // $8
        userId,                // $9 created_by
      ]
    );

    if (courseResult.rowCount === 0) {
      return NextResponse.json(
        { error: "Failed to create course" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Course created successfully",
        course: {
          id: courseResult.rows[0].id,
          code: courseResult.rows[0].code,
          name: courseResult.rows[0].name,
          credits: courseResult.rows[0].credits,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    // Unique constraint violation
    if (err.code === "23505") {
      return NextResponse.json(
        { error: "Course code already exists" },
        { status: 409 }
      );
    }

    console.error("Create course error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}