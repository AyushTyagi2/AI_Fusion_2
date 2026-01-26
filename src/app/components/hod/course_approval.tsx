"use client";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Check, X, Loader2 } from "lucide-react";

interface Course {
  id: number;
  code: string;
  name: string;
  credits: number;
  type: string;
  semester: string;
  department: string;
  description: string;
}

export default function HODPendingCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const instructorId = sessionStorage.getItem("loginId");

  async function loadCourses() {
    setLoading(true);
    const res = await fetch(
      `/api/hod_approval?instructorId=${instructorId}`
    );
    const data = await res.json();
    setCourses(data);
    setLoading(false);
  }

  useEffect(() => {
    loadCourses();
  }, []);

  async function approve(courseId: number, courseCode: string) {
    setProcessingId(courseId);
    await fetch("/api/hod_approval/accept", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, courseCode }),
    });
    await loadCourses();
    setProcessingId(null);
  }

  async function reject(courseId: number, courseCode: string) {
    setProcessingId(courseId);
    await fetch("/api/hod_approval/reject", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, courseCode }),
    });
    await loadCourses();
    setProcessingId(null);
  }

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin h-10 w-10 text-indigo-600" />
      </div>
    );

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">HOD Course Approvals</h1>
        <p className="text-slate-600 mt-1">
          Courses waiting for your approval
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
          <p className="text-slate-500 text-lg">No pending approvals 🎉</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Course Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Course Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Credits
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Semester
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {courses.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-slate-900">{c.code}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-slate-900">{c.name}</div>
                    <div className="text-sm text-slate-500 mt-1 max-w-md truncate">
                      {c.description}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                    {c.credits}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                    {c.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                    {c.semester}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                    {c.department}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      Pending
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-2">
                      <Button
                        onClick={() => approve(c.id, c.code)}
                        disabled={processingId === c.id}
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {processingId === c.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Check className="h-4 w-4" />
                        )}
                      </Button>

                      <Button
                        onClick={() => reject(c.id, c.code)}
                        disabled={processingId === c.id}
                        size="sm"
                        variant="destructive"
                      >
                        {processingId === c.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <X className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}