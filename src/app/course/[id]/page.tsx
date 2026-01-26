"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../../components/ui/tabs";
import { Input } from "../../components/ui/input";
import { Separator } from "../../components/ui/separator";
import { GraduationCap, Loader2, Search, Save } from "lucide-react";
import { toast } from "sonner"; 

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
  student_id: number | string; // Updated to allow strings (Postgres BigInt)
  name: string;
  entry_number: string;
  grade: string | null;
}

export default function CourseOfferingDetailsPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);

  // Grading Tab State
  const [gradingStudents, setGradingStudents] = useState<StudentGrade[]>([]);
  const [gradingLoading, setGradingLoading] = useState(false);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState("");

  // Batch Saving State
  // Keys are student_ids (which might be strings or numbers)
  const [unsavedChanges, setUnsavedChanges] = useState<{ [studentId: string]: string }>({});
  const [isPublishing, setIsPublishing] = useState(false);

  const [selectedCreditIndexes, setSelectedCreditIndexes] = useState<number[]>([]);

  // 1. Fetch Main Course Data
  useEffect(() => {
    const storedCode = sessionStorage.getItem("CourseCode") || "";
    setCode(storedCode);

    if (!storedCode) return;

    const fetchCourse = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/course/${encodeURIComponent(storedCode)}`);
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
  }, []);

  // 2. Fetch Grading Data (Enrollments)
  useEffect(() => {
    if (!code) return;

    const fetchGrades = async () => {
      setGradingLoading(true);
      try {
        const res = await fetch(`/api/enrolled?course_code=${encodeURIComponent(code)}`);
        if (res.ok) {
          const data = await res.json();
          setGradingStudents(data.students || []);
          setUnsavedChanges({}); // Reset unsaved changes on fresh fetch
        }
      } catch (err) {
        console.error("Failed to fetch grading data", err);
      } finally {
        setGradingLoading(false);
      }
    };

    fetchGrades();
  }, [code]);

  // 3. Handle Local Grade Update
  const handleLocalGradeChange = (studentId: number | string, newGrade: string) => {
    setGradingStudents((prev) =>
      prev.map((s) =>
        s.student_id === studentId ? { ...s, grade: newGrade } : s
      )
    );

    // Mark as unsaved
    setUnsavedChanges((prev) => ({
      ...prev,
      [studentId]: newGrade,
    }));
  };

  // 4. Publish All Changes
  const handlePublishGrades = async () => {
    const updates = Object.entries(unsavedChanges);
    if (updates.length === 0) return;

    setIsPublishing(true);

    try {
      // Create an array of promises to update all changed grades
      const promises = updates.map(async ([studentId, grade]) => {
        // FIX: Use loose comparison (==) to handle string/number mismatch
        // Postgres BigInt IDs often come as strings, while JS usually treats them as numbers
        const student = gradingStudents.find(s => s.student_id == studentId);
        
        if (!student) {
            console.error(`Could not find student with ID ${studentId} in local state.`);
            return;
        }

        console.log(`Publishing grade for ${student.entry_number}: ${grade}`);

        const response = await fetch("/api/grade", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            student_id: student.entry_number, // We send Entry Number as designed
            course_code: code,
            grade: grade,
          }),
        });

        if (!response.ok) {
           throw new Error(`Failed to update ${student.entry_number}`);
        }
      });

      await Promise.all(promises);

      // On success
      toast.success(`Successfully published ${updates.length} grades.`);
      setUnsavedChanges({}); // Clear unsaved changes

    } catch (error) {
      console.error(error);
      toast.error("Failed to publish some grades. Check console for details.");
    } finally {
      setIsPublishing(false);
    }
  };

  // 5. Search Filtering Logic
  const filteredStudents = useMemo(() => {
    if (!searchQuery) return gradingStudents;
    const lowerQuery = searchQuery.toLowerCase();
    
    return gradingStudents.filter((s) => 
      s.name.toLowerCase().includes(lowerQuery) ||
      s.entry_number.toLowerCase().includes(lowerQuery) ||
      (s.grade || "").toLowerCase().includes(lowerQuery)
    );
  }, [gradingStudents, searchQuery]);


  // Logic for Crediting Selection (Unchanged)
  const allSelected = useMemo(() => {
    if (!course?.crediting?.length) return false;
    return selectedCreditIndexes.length === course.crediting.length;
  }, [selectedCreditIndexes, course?.crediting?.length]);

  const primary = "#5D9E9C";

  if (loading) return (
    <div className="min-h-screen p-6 text-black flex items-center justify-center">Loading...</div>
  );
  
  if (!course) return (
    <div className="min-h-screen p-6 text-black flex items-center justify-center">Course Not Found</div>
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
        {/* Header Section */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
           <h1 className="text-2xl font-semibold tracking-tight text-black">
             {course.code}: {course.name}
           </h1>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="grading" className="w-full">
          <TabsList className="w-full sm:w-fit bg-white/70 backdrop-blur-xl border border-slate-200/70 shadow-sm rounded-2xl p-1">
            <TabsTrigger value="main" className="rounded-xl">Main</TabsTrigger>
            <TabsTrigger value="grading" className="rounded-xl">Grading</TabsTrigger>
            <TabsTrigger value="enrollments" className="rounded-xl">Enrollments</TabsTrigger>
            <TabsTrigger value="stats" className="rounded-xl">Stats</TabsTrigger>
          </TabsList>
          
          <style jsx global>{`
            [data-state="active"][data-radix-collection-item] {
              background: ${primary} !important;
              color: white !important;
              box-shadow: 0 12px 30px -18px rgba(93, 158, 156, 0.9) !important;
            }
          `}</style>

          <TabsContent value="main">
             <div className="p-4 bg-white/50 rounded-xl">Main Tab Placeholder</div>
          </TabsContent>

          {/* GRADING TAB CONTENT */}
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
<<<<<<< HEAD
                
                <div className="flex items-center gap-2 w-full md:w-auto">
                   <div className="text-xs text-black/50 bg-white/50 px-3 py-1.5 rounded-xl border border-slate-100 whitespace-nowrap">
                    Total: <span className="font-semibold text-black">{gradingStudents.length}</span>
=======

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
>>>>>>> 91fa42415381862a864233d21ab6f23e930eb09e
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-2 space-y-4">
                {/* Search and Action Bar */}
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
                      backgroundColor: Object.keys(unsavedChanges).length > 0 ? primary : undefined 
                    }}
                  >
                    {isPublishing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Publishing...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" /> 
                        Publish Grades {Object.keys(unsavedChanges).length > 0 && `(${Object.keys(unsavedChanges).length})`}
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
                            key={student.student_id}
                            className={`grid grid-cols-1 md:grid-cols-12 gap-3 items-center rounded-2xl border bg-white/60 p-3 transition-all duration-300 ${
                              unsavedChanges[student.student_id] 
                                ? "border-amber-300/50 bg-amber-50/30 shadow-sm" // Highlight unsaved rows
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
                                onChange={(e) => handleLocalGradeChange(student.student_id, e.target.value)}
                              />
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="py-10 text-center text-sm text-black/60 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                          {searchQuery ? "No students match your search." : "No students found enrolled in this course."}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>
    </div>
  );
}