// app/api/user_details/route.ts
import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const loginId = searchParams.get("loginId");

    if (!loginId) {
      return NextResponse.json({ error: "loginId required" }, { status: 400 });
    }

    const result = await queryWithTimeout(
      `
      SELECT
        id,
        login_id,
        name,
        email
      FROM users
      WHERE login_id = $1
        AND is_deleted = FALSE
      `,
      [loginId.toUpperCase()]
    );

    if (result.rowCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}