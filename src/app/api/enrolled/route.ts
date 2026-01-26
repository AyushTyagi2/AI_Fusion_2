import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const courseCode = searchParams.get('course_code');

    if (!courseCode) {
      return NextResponse.json(
        { error: 'Missing required parameter: course_code' },
        { status: 400 }
      );
    }

    // FIXED QUERY:
    // 1. entry_number -> u.login_id
    // 2. name -> Concat(u.first_name, u.last_name)
    const query = `
      SELECT 
        u.id AS student_id,
        TRIM(CONCAT(u.first_name, ' ', u.last_name)) AS name,
        u.login_id AS entry_number,
        ce.grade
      FROM course_enrollments ce
      JOIN users u ON ce.student_id = u.id
      JOIN course_offerings co ON ce.course_offering_id = co.id
      JOIN courses c ON co.course_id = c.id
      WHERE c.code = $1
        AND ce.is_deleted = FALSE
        AND ce.enrollment_status = 'ACTIVE'
      ORDER BY u.login_id ASC;
    `;

    const client = await pool.connect();
    
    try {
      const result = await client.query(query, [courseCode]);
      
      return NextResponse.json({
        course: courseCode,
        count: result.rowCount,
        students: result.rows
      });
      
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error fetching course enrollments:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}