import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      code,
      title,
      ltp,
      status,
      author_id,
      frequency,
      has_lab,
      credits,
      prerequisites,
      objectives,
      created_by,
    } = body;

    // Validate required fields
    if (!code || !title || !credits || !ltp || !status || !frequency) {
      return NextResponse.json(
        { error: "Missing required fields: code, title, credits, ltp, status, frequency" },
        { status: 400 }
      );
    }

    // Insert into courses table
    const courseResult = await queryWithTimeout(
      `
      INSERT INTO courses (
        code, title, ltp, status, author_id,
        frequency, has_lab, credits,
        prerequisites, objectives,
        created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id, code, title;
      `,
      [
        code,
        title,
        ltp,
        status,
        author_id || null,
        frequency,
        has_lab || false,
        credits,
        prerequisites || null,
        objectives || null,
        created_by || "ui",
      ]
    );

    const course = courseResult.rows[0];

    return NextResponse.json(
      { 
        id: course.id,
        code: course.code,
        title: course.title,
        message: "Course created successfully"
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Error creating course:", err);
    
    // Handle unique constraint violations
    if (err.code === "23505") {
      return NextResponse.json(
        { error: "A course with this code already exists" },
        { status: 409 }
      );
    }
    
    return NextResponse.json(
      { error: err.message || "Failed to create course" },
      { status: 500 }
    );
  }
}