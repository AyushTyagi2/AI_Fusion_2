import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { queryWithTimeout } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { courseCode, studentId, enrollmentType } = await req.json();

    if (!courseCode || !studentId || !enrollmentType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 1️⃣ Authenticate
    const token = (await cookies()).get("auth")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyJWT(token);

    // Optional safety: prevent someone enrolling as another student
    if (payload.sub !== studentId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2️⃣ Single atomic enrollment with eligibility enforced
    const result = await queryWithTimeout(
      `
      INSERT INTO course_enrollments (
        course_offering_id,
        student_id,
        enrollment_type,
        enrollment_status,
        created_by
      )
      SELECT
        co.id,
        stu.id,
        $4,
        'ACTIVE',
        stu.login_id
      FROM course_offerings co
      JOIN courses c 
        ON c.id = co.course_id
      JOIN users stu 
        ON stu.login_id = $1
      JOIN person p 
        ON p.org_id = stu.login_id
      WHERE
        c.code = $2
        AND co.acad_session = $3
        AND co.is_deleted = FALSE
        AND co.is_hod_approved = TRUE

        -- Branch eligibility
        AND (co.enrollment_criteria -> 'allowedBranches') ? p.dept_name

        -- Entry year eligibility
        AND (co.enrollment_criteria -> 'allowedEntryYears') ? p.year_of_entry::text

      RETURNING id, uuid;
      `,
      [
        studentId,        // $1
        courseCode,      // $2
        "2023-24",       // $3
        enrollmentType, // $4
      ]
    );

    // 3️⃣ Eligibility or offering mismatch
    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "Not eligible or course not approved for enrollment" },
        { status: 403 }
      );
    }

    // 4️⃣ Success
    return NextResponse.json(
      {
        enrollmentId: result.rows[0].id,
        uuid: result.rows[0].uuid,
      },
      { status: 201 }
    );
  } catch (err: any) {
    // Already enrolled
    if (err.code === "23505") {
      return NextResponse.json(
        { error: "Already enrolled in this course" },
        { status: 409 }
      );
    }

    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
