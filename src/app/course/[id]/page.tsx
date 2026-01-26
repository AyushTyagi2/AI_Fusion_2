"use client";

import { useEffect, useMemo, useState } from "react";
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
import { Search, Plus, Save, X } from "lucide-react";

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

export default function CourseOfferingDetailsPage() {
  const [code, setcode] = useState("");
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);

  const [selectedCreditIndexes, setSelectedCreditIndexes] = useState<number[]>([]);

  useEffect(() => {
    setcode(sessionStorage.getItem("CourseCode") || "");

    console.log("useEffect triggered, code =", code);
    if (!code) return;

    console.log("Fetching course data for code:", code);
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

  const primary = "#5D9E9C";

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
                  Course Offering Details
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

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="gap-2 bg-white/70 border-slate-200 hover:bg-white rounded-xl text-black"
            >
              <X className="h-4 w-4" />
              Cancel
            </Button>

            <Button
              className="gap-2 rounded-xl shadow-[0_14px_35px_-18px_rgba(93,158,156,0.9)] hover:opacity-95 text-white"
              style={{ backgroundColor: primary }}
            >
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="main" className="w-full">
          <TabsList className="w-full sm:w-fit bg-white/70 backdrop-blur-xl border border-slate-200/70 shadow-sm rounded-2xl p-1">
            <TabsTrigger value="main" className="rounded-xl">
              Main
            </TabsTrigger>
            <TabsTrigger value="enrollments" className="rounded-xl">
              Enrollments
            </TabsTrigger>
            <TabsTrigger value="stats" className="rounded-xl">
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
                      <SelectContent>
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
                      <SelectContent>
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

    // refetch course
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
        </Tabs>
      </div>
    </div>
  );
}
