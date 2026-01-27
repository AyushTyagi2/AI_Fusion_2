"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../../components/ui/tabs";
import { Input } from "../../components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../components/ui/select";
import { Checkbox } from "../../components/ui/checkbox";
import { Separator } from "../../components/ui/separator";
import { Badge } from "../../components/ui/badge";
import {
  GraduationCap,
  Loader2,
  Search,
  Save,
  Plus,
  X,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";

const CHART_COLORS = [
  "#5D9E9C",
  "#0f766e",
  "#14b8a6",
  "#99f6e4",
  "#64748b",
  "#94a3b8",
];

// --- Types ---
interface Course {
  id: number;
  code: string;
  name: string;
  credits: number;
  description: string;
  offeringDepartment: string;
  session: string;
  section: string;
  slot: string;
  status: string;
  departments: string[];
  sections: string[];
  crediting: {
    degree: string;
    department: string;
    category: string;
    entryYear: string;
  }[];
}

interface StudentGrade {
  student_id: number | string;
  name: string;
  entry_number: string;
  grade: string | null;
}

interface EnrolledStudent {
  student_id: number | string;
  name: string;
  entry_number: string;
  status: string;
}

export default function CourseOfferingDetailsPage() {
  const primary = "#5D9E9C";
  const router = useRouter();

  // ✅ Course Meta State
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);

  // ✅ Crediting Selection State
  const [selectedCreditIndexes, setSelectedCreditIndexes] = useState<number[]>([]);

  // ✅ Grading State
  const [gradingStudents, setGradingStudents] = useState<StudentGrade[]>([]);
  const [gradingLoading, setGradingLoading] = useState(false);

  // ✅ Search State (Grading)
  const [searchQuery, setSearchQuery] = useState("");

  // ✅ Batch Publish State
  const [unsavedChanges, setUnsavedChanges] = useState<{ [studentId: string]: string }>({});
  const [isPublishing, setIsPublishing] = useState(false);

  const [enrolledStudents, setEnrolledStudents] = useState<EnrolledStudent[]>([]);
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(false);

  

  // ---------------------------
  // 1) Read stored course code
  // ---------------------------
  useEffect(() => {
    const storedCode = sessionStorage.getItem("CourseCode") || "";
    setCode(storedCode);
  }, []);

  // ---------------------------
  // 2) Fetch Course Data
  // ---------------------------
  useEffect(() => {
    if (!code) return;

    const fetchCourse = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/course/${encodeURIComponent(code)}`);
        if (!res.ok) {
          setCourse(null);
          return;
        }
        const data = await res.json();
        setCourse(data);
      } catch (err) {
        console.error("Failed to fetch course", err);
        setCourse(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [code]);

  // ---------------------------
  // 3) Fetch Grading Students
  // ---------------------------
  useEffect(() => {
    if (!code) return;

    const fetchGrades = async () => {
      setGradingLoading(true);
      try {
        const res = await fetch(`/api/enrolled?course_code=${encodeURIComponent(code)}`);
        if (res.ok) {
          const data = await res.json();
          setGradingStudents(data.students || []);
          setUnsavedChanges({});
        }
      } catch (err) {
        console.error("Failed to fetch grading data", err);
      } finally {
        setGradingLoading(false);
      }
    };

    fetchGrades();
  }, [code]);

   const fetchEnrollments = async () => {
    if (!code) return;

    setEnrollmentsLoading(true);
    try {
      console.log("Fetching enrollments for course code:", code);
      const res = await fetch(
        `/api/ins_enroll?course_code=${encodeURIComponent(code)}`
      );
      console.log("Enrollments response:", res);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setEnrolledStudents(data.students || []);
    } catch {
      toast.error("Failed to fetch enrollments");
    } finally {
      setEnrollmentsLoading(false);
    }
  };
  // ---------------------------
  // 4) Crediting selection logic
  // ---------------------------
  const allSelected = useMemo(() => {
    if (!course?.crediting?.length) return false;
    return selectedCreditIndexes.length === course.crediting.length;
  }, [selectedCreditIndexes, course?.crediting?.length]);

  const someSelected = useMemo(() => {
    return selectedCreditIndexes.length > 0 && !allSelected;
  }, [selectedCreditIndexes.length, allSelected]);

  function handleCreditSelect(idx: number, checked: boolean) {
    if (checked) {
      setSelectedCreditIndexes((prev) => [...prev, idx]);
    } else {
      setSelectedCreditIndexes((prev) => prev.filter((i) => i !== idx));
    }
  }

  function toggleSelectAll() {
    if (!course?.crediting?.length) return;
    if (allSelected) setSelectedCreditIndexes([]);
    else setSelectedCreditIndexes(course.crediting.map((_, idx) => idx));
  }

  // ---------------------------
  // 5) Local grade change
  // ---------------------------
  const handleLocalGradeChange = (studentId: number | string, newGrade: string) => {
    setGradingStudents((prev) =>
      prev.map((s) => (s.student_id === studentId ? { ...s, grade: newGrade } : s))
    );

    setUnsavedChanges((prev) => ({
      ...prev,
      [studentId]: newGrade,
    }));
  };

  // ---------------------------
  // 6) Publish all grades
  // ---------------------------
  const handlePublishGrades = async () => {
    const updates = Object.entries(unsavedChanges);
    if (updates.length === 0) return;

    setIsPublishing(true);

    try {
      const promises = updates.map(async ([studentId, grade]) => {
        const student = gradingStudents.find((s) => s.student_id == studentId);

        if (!student) {
          console.error(`Could not find student with ID ${studentId} in local state.`);
          return;
        }

        const response = await fetch("/api/grade", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            student_id: student.entry_number,
            course_code: code,
            grade,
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to update ${student.entry_number}`);
        }
      });

      await Promise.all(promises);

      toast.success(`Successfully published ${updates.length} grades.`);
      setUnsavedChanges({});
    } catch (error) {
      console.error(error);
      toast.error("Failed to publish some grades. Check console for details.");
    } finally {
      setIsPublishing(false);
    }
  };



  /* ================= STATS ================= */

  const statsData = useMemo(() => {
    const yearCount: Record<string, number> = {};
    const deptYear: Record<string, Record<string, number>> = {};
    const deptTotal: Record<string, number> = {};

    enrolledStudents.forEach((s) => {
      const year = s.entry_number.slice(0, 4);
      const dept = s.entry_number.slice(4, 7);

      yearCount[year] = (yearCount[year] || 0) + 1;
      deptTotal[dept] = (deptTotal[dept] || 0) + 1;

      deptYear[dept] = deptYear[dept] || {};
      deptYear[dept][year] = (deptYear[dept][year] || 0) + 1;
    });

    return {
      yearWise: Object.entries(yearCount).map(([year, count]) => ({ year, count })),
      deptYearWise: Object.entries(deptYear).map(([dept, data]) => ({
        dept,
        ...data,
      })),
      deptTotal: Object.entries(deptTotal).map(([dept, count]) => ({ dept, count })),
    };
  }, [enrolledStudents]);
  // ---------------------------
  // 7) Search filter for grading
  // ---------------------------
   const filteredStudents = useMemo(() => {
    const seen = new Set();
    return gradingStudents.filter((s) => {
      const key = `${s.student_id}-${s.entry_number}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return (
        !searchQuery ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.entry_number.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [gradingStudents, searchQuery]);


  // ---------------------------
  // Loading / Not Found
  // ---------------------------
  if (loading)
    return (
      <div
        className="min-h-screen p-6 text-black"
        style={{
          background:
            "radial-gradient(circle at top left, rgba(93,158,156,0.18), transparent 45%), radial-gradient(circle at bottom right, rgba(93,158,156,0.12), transparent 45%), linear-gradient(to bottom right, #f8fafc, #ffffff, #f1f5f9)",
        }}
      >
        <div className="max-w-6xl mx-auto">
          <Card className="bg-white/80 backdrop-blur-xl border border-slate-200/70 shadow-[0_10px_40px_-20px_rgba(15,23,42,0.35)] rounded-2xl">
            <CardContent className="py-12 text-center">
              <div className="flex flex-col items-center gap-3">
                <div
                  className="h-10 w-10 rounded-2xl animate-pulse"
                  style={{ backgroundColor: "rgba(93,158,156,0.25)" }}
                />
                <p className="text-sm text-black/70">Loading course details...</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );

  if (!course)
    return (
      <div
        className="min-h-screen p-6 text-black"
        style={{
          background:
            "radial-gradient(circle at top left, rgba(93,158,156,0.18), transparent 45%), radial-gradient(circle at bottom right, rgba(93,158,156,0.12), transparent 45%), linear-gradient(to bottom right, #f8fafc, #ffffff, #f1f5f9)",
        }}
      >
        <div className="max-w-6xl mx-auto">
          <Card className="bg-white/80 backdrop-blur-xl border border-slate-200/70 shadow-[0_10px_40px_-20px_rgba(15,23,42,0.35)] rounded-2xl">
            <CardContent className="py-12 text-center">
              <p className="text-sm text-black/70">Course not found.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );

  // ---------------------------
  // UI
  // ---------------------------
  return (
    <div
      className="min-h-screen text-black"
      style={{
        background:
          "radial-gradient(circle at top left, rgba(93,158,156,0.18), transparent 45%), radial-gradient(circle at bottom right, rgba(93,158,156,0.12), transparent 45%), linear-gradient(to bottom right, #f8fafc, #ffffff, #f1f5f9)",
      }}
    >
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs text-black/60">
              Dashboard / Course Offering /{" "}
              <span className="text-black font-semibold">{course.code}</span>
            </p>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <div
                  className="h-10 w-10 rounded-2xl shadow-sm flex items-center justify-center"
                  style={{ backgroundColor: "rgba(93,158,156,0.18)" }}
                >
                  <div className="h-4 w-4 rounded-full" style={{ backgroundColor: primary }} />
                </div>

                <h1 className="text-2xl font-semibold tracking-tight text-black">
                  {course.code}: {course.name}
                </h1>
              </div>

              <Badge
                className={`border shadow-sm ${
                  course.status === "Enrolling"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-50 text-black/80 border-slate-200"
                }`}
              >
                {course.status}
              </Badge>

              <Badge className="border shadow-sm bg-white/70 text-black/80 border-slate-200">
                {course.session || "N/A"}
              </Badge>

              <Badge className="border shadow-sm bg-white/70 text-black/80 border-slate-200">
                Section {course.section || "—"}
              </Badge>
            </div>
          </div>

            <div className="flex justify-between items-center">
    
          <Button
            variant="outline"
            onClick={() => router.push("/instructor/Instructor_courses")}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Exit
          </Button>
        </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="main" className="w-full"
        onValueChange={(v) => v === "enrollments" && fetchEnrollments()}>
          <TabsList className="w-full sm:w-fit bg-white/70 backdrop-blur-xl border border-slate-200/70 shadow-sm rounded-2xl p-1">
            <TabsTrigger value="main" className="rounded-xl text-black">
              Main
            </TabsTrigger>
            <TabsTrigger value="grading" className="rounded-xl text-black">
              Grading
            </TabsTrigger>
            <TabsTrigger value="enrollments" className="rounded-xl text-black">
              Enrollments
            </TabsTrigger>
            <TabsTrigger value="stats" className="rounded-xl text-black">
              Stats
            </TabsTrigger>
          </TabsList>

          <style jsx global>{`
            [data-state="active"][data-radix-collection-item] {
              background: ${primary} !important;
              color: white !important;
              box-shadow: 0 12px 30px -18px rgba(93, 158, 156, 0.9) !important;
            }
          `}</style>

          {/* MAIN TAB */}
          <TabsContent value="main" className="space-y-6 mt-6">
            {/* Main Form */}
            <Card className="bg-white/80 backdrop-blur-xl border border-slate-200/70 shadow-[0_10px_40px_-20px_rgba(15,23,42,0.35)] rounded-2xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-base text-black flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: primary }} />
                  Offering Information
                </CardTitle>
              </CardHeader>

              <CardContent className="pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Course */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-black">Course</label>
                    <div className="flex gap-2">
                      <Input
                        value={`${course.code} :: ${course.name}`}
                        readOnly
                        className="bg-white border-slate-200 text-black placeholder:text-black/40 rounded-xl h-10 shadow-sm"
                      />
                      <Button
                        variant="outline"
                        className="gap-2 border-slate-200 bg-white hover:bg-slate-50 rounded-xl text-black"
                      >
                        <Search className="h-4 w-4" />
                        Lookup
                      </Button>
                    </div>
                    <p className="text-xs text-black/60">
                      Credits:{" "}
                      <span className="text-black font-semibold">{course.credits ?? "-"}</span>
                    </p>
                  </div>

                  {/* Offering Department */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-black">Offering Department</label>
                    <Select
                      value={course.offeringDepartment || ""}
                      onValueChange={(value) => setCourse({ ...course, offeringDepartment: value })}
                    >
                      <SelectTrigger className="h-10 bg-white border-slate-200 text-black rounded-xl shadow-sm">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent  className="bg-white text-slate-900">
                        {course.departments?.map((d) => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Course Status */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-black">Course Status</label>
                    <Select
                      value={course.status || ""}
                      onValueChange={(value) => setCourse({ ...course, status: value })}
                    >
                      <SelectTrigger className="h-10 bg-white border-slate-200 text-black rounded-xl shadow-sm">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent className="bg-white text-slate-900">
                        <SelectItem value="Enrolling">Enrolling</SelectItem>
                        <SelectItem value="Closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Section */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-black">Section</label>
                    <Select
                      value={course.section || ""}
                      onValueChange={(value) => setCourse({ ...course, section: value })}
                    >
                      <SelectTrigger className="h-10 bg-white border-slate-200 text-black rounded-xl shadow-sm">
                        <SelectValue placeholder="Select section" />
                      </SelectTrigger>
                      <SelectContent className="bg-white text-slate-900">
                        {course.sections?.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Academic Session */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-black">Academic Session</label>
                    <Input
                      value={course.session || ""}
                      onChange={(e) => setCourse({ ...course, session: e.target.value })}
                      className="h-10 bg-white border-slate-200 text-black rounded-xl shadow-sm"
                    />
                  </div>

                  {/* Slot */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-black">Slot</label>
                    <Select
                      value={course.slot || ""}
                      onValueChange={(value) => setCourse({ ...course, slot: value })}
                    >
                      <SelectTrigger className="h-10 bg-white border-slate-200 text-black rounded-xl shadow-sm">
                        <SelectValue placeholder="Select slot type" />
                      </SelectTrigger>
                      <SelectContent className="bg-white text-slate-900">
                        <SelectItem value="Lab">Lab Courses</SelectItem>
                        <SelectItem value="Theory">Theory</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="text-sm text-black/70 leading-relaxed">
                  <span className="font-semibold text-black">Description:</span>{" "}
                  {course.description || "No description added."}
                </div>
              </CardContent>
            </Card>

            {/* Crediting Categorization */}
            <Card className="bg-white/80 backdrop-blur-xl border border-slate-200/70 shadow-[0_10px_40px_-20px_rgba(15,23,42,0.35)] rounded-2xl">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base text-black flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: primary }} />
                    Crediting Categorization
                  </CardTitle>
                  <p className="text-xs text-black/60 mt-1">
                    Choose the applicable crediting rules (you can select multiple).
                  </p>
                </div>

                <Button
                  variant="outline"
                  className="gap-2 bg-white border-slate-200 hover:bg-slate-50 rounded-xl text-black"
                  onClick={async () => {
                    if (!course) return;

                    await fetch(`/api/course/${encodeURIComponent(course.code)}/crediting`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        degree: "B.Tech",
                        department: "CSE",
                        category: "Core",
                        entryYear: "2023",
                      }),
                    });

                    const res = await fetch(`/api/course/${encodeURIComponent(course.code)}`);
                    const data = await res.json();
                    setCourse(data);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </CardHeader>

              <CardContent className="pt-2">
                {/* Table Header */}
                <div className="hidden md:grid grid-cols-12 gap-3 px-3 py-2 text-xs font-semibold text-black/70">
                  <div className="col-span-3">Degree</div>
                  <div className="col-span-3">Department</div>
                  <div className="col-span-3">Category</div>
                  <div className="col-span-2">Entry Year</div>
                  <div className="col-span-1 flex justify-end">
                    <Checkbox
                      checked={allSelected}
                      // @ts-ignore
                      indeterminate={someSelected}
                      onCheckedChange={() => toggleSelectAll()}
                    />
                  </div>
                </div>

                <Separator className="my-2" />

                {/* Rows */}
                <div className="space-y-3">
                  {course.crediting?.length ? (
                    course.crediting.map((c, idx) => {
                      const isSelected = selectedCreditIndexes.includes(idx);

                      return (
                        <div
                          key={idx}
                          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center rounded-2xl border p-3 transition-all"
                          style={{
                            borderColor: isSelected
                              ? "rgba(93,158,156,0.55)"
                              : "rgba(226,232,240,0.9)",
                            background: isSelected
                              ? "linear-gradient(135deg, rgba(93,158,156,0.12), rgba(255,255,255,0.9))"
                              : "rgba(255,255,255,0.75)",
                            boxShadow: isSelected
                              ? "0 18px 45px -28px rgba(93,158,156,0.95)"
                              : "0 10px 25px -25px rgba(15,23,42,0.25)",
                          }}
                        >
                          <div className="md:col-span-3">
                            <p className="text-xs text-black/50 md:hidden">Degree</p>
                            <Input
                              value={c.degree}
                              readOnly
                              className="bg-white border-slate-200 h-10 rounded-xl text-black"
                            />
                          </div>

                          <div className="md:col-span-3">
                            <p className="text-xs text-black/50 md:hidden">Department</p>
                            <Input
                              value={c.department}
                              readOnly
                              className="bg-white border-slate-200 h-10 rounded-xl text-black"
                            />
                          </div>

                          <div className="md:col-span-3">
                            <p className="text-xs text-black/50 md:hidden">Category</p>
                            <Input
                              value={c.category}
                              readOnly
                              className="bg-white border-slate-200 h-10 rounded-xl text-black"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <p className="text-xs text-black/50 md:hidden">Entry Year</p>
                            <Input
                              value={c.entryYear}
                              readOnly
                              className="bg-white border-slate-200 h-10 rounded-xl text-black"
                            />
                          </div>

                          <div className="md:col-span-1 flex md:justify-end">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={(checked) => handleCreditSelect(idx, !!checked)}
                            />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-10 text-center text-sm text-black/60">
                      No crediting rules available.
                    </div>
                  )}
                </div>

                {/* Selection Summary */}
                <div className="mt-5 flex items-center justify-between text-xs text-black/60">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: primary }} />
                    Selected:{" "}
                    <span className="text-black font-semibold">{selectedCreditIndexes.length}</span>
                  </span>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedCreditIndexes([])}
                    disabled={selectedCreditIndexes.length === 0}
                    className="rounded-xl text-black/70 hover:bg-slate-100"
                  >
                    Clear Selection
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ✅ GRADING TAB */}
          <TabsContent value="grading" className="space-y-6 mt-6">
            <Card className="bg-white/80 backdrop-blur-xl border border-slate-200/70 shadow-[0_10px_40px_-20px_rgba(15,23,42,0.35)] rounded-2xl">
              <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base text-black flex items-center gap-2">
                    <GraduationCap className="h-5 w-5" style={{ color: primary }} />
                    Student Grading
                  </CardTitle>
                  <p className="text-xs text-black/60 mt-1">
                    Enter grades below. Changes are saved only when you click Publish.
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                  <div className="text-xs text-black/50 bg-white/50 px-3 py-1.5 rounded-xl border border-slate-100 whitespace-nowrap">
                    Total: <span className="font-semibold text-black">{gradingStudents.length}</span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-2 space-y-4">
                {/* Search + Publish */}
                <div className="flex flex-col sm:flex-row gap-3 justify-between items-center bg-white/40 p-2 rounded-xl border border-slate-100/50">
                  <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      placeholder="Search name, entry no, or grade..."
                      className="pl-9 bg-white border-slate-200/80 rounded-xl h-9"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <Button
                    onClick={handlePublishGrades}
                    disabled={Object.keys(unsavedChanges).length === 0 || isPublishing}
                    className="w-full sm:w-auto rounded-xl transition-all"
                    style={{
                      backgroundColor: Object.keys(unsavedChanges).length > 0 ? primary : undefined,
                    }}
                  >
                    {isPublishing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Publishing...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Publish Grades{" "}
                        {Object.keys(unsavedChanges).length > 0 &&
                          `(${Object.keys(unsavedChanges).length})`}
                      </>
                    )}
                  </Button>
                </div>

                {gradingLoading ? (
                  <div className="py-12 flex flex-col items-center justify-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
                    <p className="text-sm text-black/60">Fetching enrollments...</p>
                  </div>
                ) : (
                  <>
                    {/* Table Header */}
                    <div className="hidden md:grid grid-cols-12 gap-3 px-3 py-2 text-xs font-semibold text-black/70">
                      <div className="col-span-5">Student Name</div>
                      <div className="col-span-4">Entry Number</div>
                      <div className="col-span-3">Grade</div>
                    </div>

                    <Separator className="my-2" />

                    {/* Rows */}
                    <div className="space-y-3">
                      {filteredStudents.length > 0 ? (
                        filteredStudents.map((student) => (
                          <div
                            key={`${student.student_id}-${student.entry_number}`}
                            className={`grid grid-cols-1 md:grid-cols-12 gap-3 items-center rounded-2xl border bg-white/60 p-3 transition-all duration-300 ${
                              unsavedChanges[student.student_id]
                                ? "border-amber-300/50 bg-amber-50/30 shadow-sm"
                                : "border-slate-200/60 hover:bg-white hover:shadow-md"
                            }`}
                          >
                            <div className="md:col-span-5">
                              <p className="text-xs text-black/50 md:hidden mb-1">Student Name</p>
                              <div className="font-medium text-black px-1">{student.name}</div>
                            </div>

                            <div className="md:col-span-4">
                              <p className="text-xs text-black/50 md:hidden mb-1">Entry Number</p>
                              <div className="text-sm text-black/80 px-1 font-mono tracking-tight">
                                {student.entry_number}
                              </div>
                            </div>

                            <div className="md:col-span-3 relative">
                              <p className="text-xs text-black/50 md:hidden mb-1">Grade</p>
                              <Input
                                value={student.grade || ""}
                                placeholder="Grade"
                                className={`h-9 rounded-xl text-black focus:ring-1 focus:ring-teal-500/50 pr-8 ${
                                  unsavedChanges[student.student_id]
                                    ? "bg-white border-amber-300 ring-1 ring-amber-100"
                                    : "bg-white border-slate-200"
                                }`}
                                onChange={(e) =>
                                  handleLocalGradeChange(student.student_id, e.target.value)
                                }
                              />
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="py-10 text-center text-sm text-black/60 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                          {searchQuery
                            ? "No students match your search."
                            : "No students found enrolled in this course."}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Placeholders */}
          <TabsContent value="enrollments" className="mt-6">
  <Card className="bg-white/80 backdrop-blur-xl border border-slate-200/70 rounded-2xl">
    <CardHeader>
      <CardTitle className="text-base text-black">
        Enrolled Students
      </CardTitle>
    </CardHeader>

    <CardContent>
      {enrollmentsLoading ? (
        <div className="py-10 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
        </div>
      ) : enrolledStudents.length > 0 ? (
        <div className="space-y-3">
          {/* Header */}
          <div className="hidden md:grid grid-cols-12 gap-3 px-3 py-2 text-xs font-semibold text-black/70">
            <div className="col-span-5">Student Name</div>
            <div className="col-span-4">Entry Number</div>
            <div className="col-span-3">Status</div>
          </div>

          <Separator />

          {/* Rows */}
          {enrolledStudents.map((s) => (
            <div
              key={`${s.student_id}-${s.entry_number}`}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center rounded-2xl border bg-white/60 p-3"
            >
              <div className="md:col-span-5 font-medium text-black">
                {s.name}
              </div>
              <div className="md:col-span-4 font-mono text-black/80">
                {s.entry_number}
              </div>
              <div className="md:col-span-3">
                <Badge
                  className={
                    s.status === "ENROLLED"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-slate-50 text-slate-700 border border-slate-200"
                  }
                >
                  {s.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-10 text-center text-sm text-black/60">
          No students enrolled in this course.
        </div>
      )}
    </CardContent>
  </Card>
</TabsContent>


          <TabsContent value="stats" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-xl border border-slate-200/70 rounded-2xl">
  <CardHeader>
    <CardTitle className="text-base text-black">
      Year-wise Enrollment Trend
    </CardTitle>
  </CardHeader>

  <CardContent className="h-[320px]">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={statsData.yearWise}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="year" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="count"
          stroke={primary}
          strokeWidth={3}
          dot={{ r: 5 }}
          activeDot={{ r: 7 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </CardContent>
</Card>


           <Card className="bg-white/80 backdrop-blur-xl border border-slate-200/70 rounded-2xl">
  <CardHeader>
    <CardTitle className="text-base text-black">
      Enrollment Distribution by Department
    </CardTitle>
  </CardHeader>

  <CardContent className="h-[320px]">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Tooltip />
        <Legend verticalAlign="middle" align="right" />
        <Pie
          data={statsData.deptTotal}
          dataKey="count"
          nameKey="dept"
          cx="40%"
          cy="50%"
          outerRadius={110}
          innerRadius={60}
          paddingAngle={4}
        >
          {statsData.deptTotal.map((_, idx) => (
            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  </CardContent>
</Card>

<Card className="bg-white/80 backdrop-blur-xl border border-slate-200/70 rounded-2xl">
  <CardHeader>
    <CardTitle className="text-base text-black">
      Year-wise Distribution (Across Departments)
    </CardTitle>
  </CardHeader>

  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
    {statsData.yearWise.map((y, idx) => {
      const pieData = statsData.deptYearWise.map((d) => ({
        dept: d.dept,
        count: d[y.year] || 0,
      }));

      return (
        <div key={y.year} className="h-[260px]">
          <p className="text-sm font-semibold text-black mb-2 text-center">
            Entry Year {y.year}
          </p>

          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip />
              <Pie
                data={pieData}
                dataKey="count"
                nameKey="dept"
                outerRadius={90}
              >
                {pieData.map((_, i) => (
                  <Cell
                    key={i}
                    fill={CHART_COLORS[i % CHART_COLORS.length]}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      );
    })}
  </CardContent>
</Card>

          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}