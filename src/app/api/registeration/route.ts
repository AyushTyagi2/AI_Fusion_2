import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      loginId,
      firstName,
      lastName,
      gender,
      deptName,
      yearOfEntry,
      role,
      degree,
      category,
      dateOfBirth,
      phone,
      address,
    } = body;

    // Validate required fields
    if (!loginId || !firstName || !lastName || !gender || !deptName || 
        !yearOfEntry || !degree || !category || !dateOfBirth || !phone || !address) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Auto-generate email and set orgId same as loginId
    const email = `${loginId}@iitrpr.ac.in`;
    const orgId = loginId;
    const currentStatus = "ACTIVE";

    // Generate default password (you can change this logic)
    // For now using a default password: "Student@123"
    const defaultPassword = "Student@123";
    const saltRounds = 10;
    const passwordHashed = await bcrypt.hash(defaultPassword, saltRounds);

    // 1️⃣ Insert into person table
    const personResult = await queryWithTimeout(
      `
      INSERT INTO person (
        org_id,
        gender,
        dept_name,
        year_of_entry,
        degree,
        category,
        current_status,
        date_of_birth,
        phone,
        address,
        created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'ui')
      RETURNING id;
      `,
      [
        orgId,
        gender,
        deptName,
        yearOfEntry,
        degree,
        category,
        currentStatus,
        dateOfBirth,
        phone,
        address,
      ]
    );

    const personId = personResult.rows[0].id;

    // 2️⃣ Insert into users table
    await queryWithTimeout(
      `
      INSERT INTO users (
        login_id,
        password_hashed,
        email,
        first_name,
        last_name,
        role,
        person_id,
        created_by
      )
      VALUES ($1, $2, $3, $4, $5, $7, $6, 'ui');
      `,
      [
        loginId,
        passwordHashed,
        email,
        firstName,
        lastName,
        personId,
        role
      ]
    );

    return NextResponse.json(
      { 
        id: personId,
        loginId: loginId,
        email: email,
        message: "Student registered successfully"
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Student registration error:", err);
    
    // Handle duplicate key errors
    if (err.code === '23505') { // PostgreSQL unique violation error code
      return NextResponse.json(
        { error: "Student with this login ID already exists" },
        { status: 409 }
      );
    }
    
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}