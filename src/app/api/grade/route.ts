import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { student_id: studentEntryNumber, course_code, grade } = body;

    if (!studentEntryNumber || !course_code) {
      return NextResponse.json(
        { error: 'Missing required parameters: student_id or course_code' },
        { status: 400 }
      );
    }

    // FIXED UPDATE QUERY:
    // 1. Uses TRIM() and UPPER() for case-insensitive/whitespace-safe matching
    // 2. Explicit casting for safety
    const query = `
      UPDATE course_enrollments ce
      SET 
        grade = $1,
        updated_at = NOW()
      FROM users u, course_offerings co, courses c
      WHERE ce.student_id = u.id
        AND ce.course_offering_id = co.id
        AND co.course_id = c.id
        -- ROBUST MATCHING:
        AND UPPER(TRIM(u.login_id)) = UPPER(TRIM($2))  -- Case-insensitive entry number check
        AND UPPER(TRIM(c.code)) = UPPER(TRIM($3))      -- Case-insensitive course code check
        AND ce.is_deleted = FALSE
        AND ce.enrollment_status = 'ACTIVE'
      RETURNING ce.id, ce.grade, u.login_id as entry_number;
    `;

    const client = await pool.connect();
    
    try {
      const gradeValue = grade && grade.trim() !== '' ? grade : null;
      
      const result = await client.query(query, [gradeValue, studentEntryNumber, course_code]);

      if (result.rowCount === 0) {
        // Debugging Aid: If 404 persists, this logs what failed to match
        console.error(`Update failed for Entry: ${studentEntryNumber}, Course: ${course_code}`);
        return NextResponse.json(
          { error: `Enrollment not found for ${studentEntryNumber} in ${course_code}` },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: result.rows[0]
      });
      
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error updating grade:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}