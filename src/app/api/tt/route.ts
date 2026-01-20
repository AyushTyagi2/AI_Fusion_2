// app/api/timetable/route.ts
import { NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import { execFile } from "child_process";

type JsonAny = any;

const PYTHON_CMD = process.env.PYTHON_PATH || "python";
const PY_SCRIPT =
  process.env.PY_SCRIPT ||
  path.resolve(process.cwd(), "python", "timetable.py"); // adjust to your repo layout

if (!fs.existsSync(PY_SCRIPT)) {
  // Note: during development you may want to throw to fail fast.
  console.warn(`Python script not found at: ${PY_SCRIPT}. API will error if called.`);
}

function runPythonMatch(csvPath: string, courses: string[]): Promise<JsonAny> {
  return new Promise((resolve, reject) => {
    const coursesArg = courses.join(",");
    execFile(
      PYTHON_CMD,
      [PY_SCRIPT, "--csv", csvPath, "--courses", coursesArg],
      { maxBuffer: 10 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) {
          return reject(new Error(`Python error: ${err.message}\nStderr: ${stderr}`));
        }
        try {
          const parsed = JSON.parse(stdout);
          resolve(parsed);
        } catch (e) {
          reject(new Error(`Failed to parse Python output as JSON: ${e}\nRaw output:\n${stdout}`));
        }
      }
    );
  });
}

export const runtime = "nodejs"; // ensure Node runtime (not Edge)

async function handleRequest(csv: string | null, courses: string[] | null) {
  if (!courses || courses.length === 0) {
    return NextResponse.json({ error: "Provide courses via query or POST body" }, { status: 400 });
  }
  if (!csv) {
    return NextResponse.json({ error: "Provide csv path via query or POST body" }, { status: 400 });
  }
  // Ensure script exists
  if (!fs.existsSync(PY_SCRIPT)) {
    return NextResponse.json({ error: `Python script not found on server: ${PY_SCRIPT}` }, { status: 500 });
  }
  // Ensure csv exists (optional — if you allow URLs here, fetch separately instead)
  if (!fs.existsSync(csv)) {
    return NextResponse.json({ error: `CSV file not found on server: ${csv}` }, { status: 400 });
  }

  try {
    const result = await runPythonMatch(csv, courses);
    return NextResponse.json(result, { status: 200 });
  } catch (err: any) {
    console.error("runPythonMatch failed:", err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const csv = url.searchParams.get("csv");
  const coursesParam = url.searchParams.get("courses") || "";
  const courses = coursesParam
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return handleRequest(csv, courses);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const csv = typeof body?.csv === "string" ? body.csv : null;
    let courses: string[] | null = null;
    if (Array.isArray(body?.courses)) {
      courses = body.courses.map(String);
    } else if (typeof body?.courses === "string") {
      courses = body.courses.split(",").map((s: string) => s.trim()).filter(Boolean);
    }
    return handleRequest(csv, courses);
  } catch (e) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
