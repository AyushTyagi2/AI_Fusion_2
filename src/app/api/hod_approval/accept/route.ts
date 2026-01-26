import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { courseId, courseCode } = await req.json();
    const offeringId = courseId;
    if (!offeringId) {
      return NextResponse.json({ error: "offeringId is required" }, { status: 400 });
    }

    const result = await queryWithTimeout(
      `
      UPDATE course_offerings
      SET 
        is_hod_approved = TRUE,
        updated_at = NOW(),
        updated_by = 'HOD'
      WHERE id = $1
        AND is_deleted = FALSE
        AND is_hod_approved = FALSE
      RETURNING id;
      `,
      [offeringId]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "Already approved, deleted, or not found" },
        { status: 409 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("HOD approve error", err);
    return NextResponse.json({ error: "Approval failed" }, { status: 500 });
  }
}
