"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Card } from "../ui/card";
import { Plus, Search, Edit, Trash2, BookOpen, Filter, Award, Calendar, Building2, AlertCircle, Clock, User, Save } from "lucide-react";
import { Badge } from "../ui/badge";

interface Course {
  id: number;
  code: string;
  name: string;
  credits: number;
  type: string;
  semester: string | null;
  department: string | null;
  description: string | null;
  ltp?: string;
  slot?: string;
  section?: string;
  additionalInstructor?: string;
  offeringDepartment?: string;
  coordinator?: string;
}
interface EnrollmentCriteria {
  allowedBranches?: string[];
  allowedEntryYears?: number[];
}


interface CurrentUser {
  id: string;
  name: string;
  email: string;
}

function getInstructorId() {
  return sessionStorage.getItem("loginId") || "advisor1";
}

function getCurrentSemester() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  
  if (month >= 1 && month <= 5) return { semester: "I", year };
  if (month >= 6 && month <= 7) return { semester: "II", year };
  return { semester: "Summer", year };
}

export default function Courses() {
  const router = useRouter();

  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterSemester, setFilterSemester] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState<Partial<Course>>({});
  const [fetchedCourse, setFetchedCourse] = useState<Course | null>(null);
  
const [enrollmentCriteria, setEnrollmentCriteria] =
  useState<EnrollmentCriteria>({});
  // Fixed: Added currentUser state
  const [currentUser, setCurrentUser] = useState<CurrentUser>({
    id: "",
    name: "Loading...",
    email: ""
  });

  // Fetch current user data
  useEffect(() => {
    async function fetchCurrentUser() {
      try {
        const instructorId = getInstructorId();
        const res = await fetch(`/api/instructor?id=${encodeURIComponent(instructorId)}`);
        if (res.ok) {
          const data = await res.json();
          setCurrentUser({
            id: data.id || instructorId,
            name: data.name || "Current User",
            email: data.email || "user@example.com"
          });
        } else {
          // Fallback if API doesn't exist
          setCurrentUser({
            id: instructorId,
            name: "Current User",
            email: "user@example.com"
          });
        }
      } catch (err) {
        console.error("Failed to load current user", err);
        const instructorId = getInstructorId();
        setCurrentUser({
          id: instructorId,
          name: "Current User",
          email: "user@example.com"
        });
      }
    }
    fetchCurrentUser();
  }, []);

  const pusher = (code: string) => {
    sessionStorage.setItem("CourseCode", code);
    router.push(`/course/${encodeURIComponent(code)}`);
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code.toUpperCase().includes(searchTerm.toUpperCase()) ||
      (course.department && course.department.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === "all" || course.type === filterType;
    const matchesSemester =
      filterSemester === "all" || course.semester === filterSemester;
    return matchesSearch && matchesType && matchesSemester;
  });

  const handleAdd = () => {
    setEditingCourse(null);
    setFormData({});
    setFetchedCourse(null);
    setDialogOpen(true);
  };

  const handleFetch = async () => {
    try {
      const res = await fetch(`/api/course_by_code?code=${formData.code}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setFetchedCourse(data);
    } catch (err: any) {
      alert(err.message || "Failed to fetch course");
      setFetchedCourse(null);
    }
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData(course);
    setDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this course?")) {
      try {
        // You can add an API call here to delete from backend
        setCourses(courses.filter((c) => c.id !== id));
      } catch (err) {
        console.error("Failed to delete course", err);
        alert("Failed to delete course");
      }
    }
  };

  useEffect(() => {
    async function fetchCourses() {
      try {
        const instructorId = getInstructorId();
        const res = await fetch(
          `/api/instructor_courses?instructorId=${encodeURIComponent(instructorId)}`
        );
        const data = await res.json();
        console.log("API data:", data);
        setCourses(data);
      } catch (err) {
        console.error("Failed to load courses", err);
      }
    }
    fetchCourses();
  }, []);

  const handleSave = async () => {
    try {
      const instructorId = getInstructorId();

      // Validate required fields
      if (!formData.code || !formData.department || !formData.semester || !formData.slot) {
        alert("Please fill all required fields");
        return;
      }

      const res = await fetch("/api/create_course_instructor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode: formData.code,
          instructorId,
          department: formData.department,
          semester: formData.semester,
          slot: formData.slot,
          section: formData.section || null,
          additionalInstructor: formData.additionalInstructor !== "none" 
            ? formData.additionalInstructor 
            : null,
            enrollmentCriteria,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create course offering");
      }

      // Reload instructor courses
      const refresh = await fetch(
        `/api/instructor_courses?instructorId=${encodeURIComponent(instructorId)}`
      );
      const data = await refresh.json();
      setCourses(data);

      setDialogOpen(false);
      setFetchedCourse(null);
      setFormData({});
      
      alert("Course offering created successfully! Pending HOD approval.");
    } catch (err: any) {
      alert(err.message || "Failed to save course offering");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-green-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-4 rounded-2xl shadow-lg">
              <BookOpen className="size-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-slate-800 tracking-tight">Courses</h1>
              <p className="text-slate-600 mt-1">Manage course catalog and offerings</p>
            </div>
          </div>
          <Button 
            onClick={handleAdd} 
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-200 px-6"
          >
            <Plus className="size-5 mr-2" />
            Offer Course
          </Button>
        </div>

        {/* Search and Filters */}
        <Card className="p-6 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
                <Input
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-black text-black placeholder:text-black focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="size-5 text-slate-500" />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="h-11 border-black text-black data-[placeholder]:text-black">
                  <SelectValue placeholder="Course Type" />
                </SelectTrigger>
                <SelectContent className="bg-white text-slate-900">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Mandatory">Mandatory</SelectItem>
                  <SelectItem value="Elective">Elective</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Select value={filterSemester} onValueChange={setFilterSemester}>
                <SelectTrigger className="h-11 border-black text-black data-[placeholder]:text-black">
                  <SelectValue placeholder="Semester" />
                </SelectTrigger>
                <SelectContent className="bg-white text-slate-900">
                  <SelectItem value="all">All Semesters</SelectItem>
                  <SelectItem value="I">I</SelectItem>
                  <SelectItem value="II">II</SelectItem>
                  <SelectItem value="Summer">Summer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-slate-600 font-medium">
            Showing <span className="text-green-600 font-bold">{filteredCourses.length}</span> course{filteredCourses.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <Card 
              key={course.id}
              onClick={() => pusher(course.code)}
              className="
                group cursor-pointer
                hover:shadow-2xl transition-all duration-300
                border-0 shadow-lg bg-white
                overflow-hidden hover:-translate-y-1
              "
            >               
              <div className="p-6 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        {course.code}
                      </span>
                      <Badge
                        variant={course.type === "Mandatory" ? "default" : "secondary"}
                        className={
                          course.type === "Mandatory"
                            ? "bg-blue-100 text-blue-700 border-0"
                            : "bg-amber-100 text-amber-700 border-0"
                        }
                      >
                        {course.type}
                      </Badge>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 leading-tight group-hover:text-green-600 transition-colors">
                      {course.name}
                    </h3>
                  </div>
                </div>

                {/* Course Details */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-3 text-slate-600">
                    <Award className="size-5 text-green-500" />
                    <span className="font-medium">{course.credits} Credits</span>
                  </div>
                  
                  {course.semester && (
                    <div className="flex items-center gap-3 text-slate-600">
                      <Calendar className="size-5 text-blue-500" />
                      <span className="font-medium">{course.semester} Semester</span>
                    </div>
                  )}
                  
                  {course.department && (
                    <div className="flex items-center gap-3 text-slate-600">
                      <Building2 className="size-5 text-purple-500" />
                      <span className="font-medium">{course.department}</span>
                    </div>
                  )}
                </div>

                {/* Description */}
                {course.description && (
                  <p className="text-slate-600 text-sm line-clamp-2 pt-2 border-t border-slate-100">
                    {course.description}
                  </p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(course)}
                    className="hover:bg-blue-50 hover:text-blue-600 h-10 w-10 p-0 transition-colors"
                  >
                    <Edit className="size-4" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(course.id)}
                    className="hover:bg-red-50 hover:text-red-600 h-10 w-10 p-0 transition-colors"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredCourses.length === 0 && (
          <div className="text-center py-16">
            <BookOpen className="size-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No courses found</h3>
            <p className="text-slate-500">Try adjusting your search or filters</p>
          </div>
        )}

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">
                Offer Course for Enrollment
              </DialogTitle>
              <p className="text-sm text-gray-500">
                Configure course offering details for the current semester
              </p>
            </DialogHeader>
            
            <div className="space-y-6 py-4">
              {/* STEP 1: Course Code Input with Fetch */}
              <div className="space-y-2">
                <Label htmlFor="courseCode" className="text-sm font-medium">
                  Course Code <span className="text-red-500">*</span>
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="courseCode"
                    value={formData.code || ""}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. CS201, MATH101"
                    className="flex-1"
                    disabled={!!fetchedCourse}
                  />
                  <Button 
                    onClick={handleFetch}
                    variant="outline"
                    className="shrink-0"
                    disabled={!formData.code || !!fetchedCourse}
                  >
                    <Search className="w-4 h-4 mr-2" />
                    {fetchedCourse ? "Fetched" : "Fetch"}
                  </Button>
                </div>
                <p className="text-xs text-gray-500">
                  Enter a course code and click Fetch to retrieve approved course details
                </p>
              </div>

              {/* Fetched Course Preview - READ ONLY */}
              {fetchedCourse && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-blue-900 text-lg">
                        {fetchedCourse.name}
                      </h3>
                      <p className="text-sm text-blue-700 mt-1">
                        {fetchedCourse.code}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFetchedCourse(null);
                        setFormData({ code: "" });
                      }}
                      className="text-blue-700 hover:text-blue-900"
                    >
                      Change
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center text-sm text-blue-800">
                      <BookOpen className="w-4 h-4 mr-2" />
                      <span className="font-medium">Credits:</span>
                      <span className="ml-1">{fetchedCourse.credits}</span>
                    </div>
                    
                    {fetchedCourse.ltp && (
                      <div className="flex items-center text-sm text-blue-800">
                        <Clock className="w-4 h-4 mr-2" />
                        <span className="font-medium">L-T-P-S:</span>
                        <span className="ml-1">{fetchedCourse.ltp}</span>
                      </div>
                    )}
                  </div>
                  
                  {fetchedCourse.description && (
                    <p className="text-sm text-blue-800 pt-2 border-t border-blue-200">
                      {fetchedCourse.description}
                    </p>
                  )}
                  
                  <Badge variant="outline" className="text-blue-700 border-blue-300">
                    Auto-populated (Read-only)
                  </Badge>
                </div>
              )}
              
              {/* STEP 2: Offering Details (Only show after fetch) */}
              {fetchedCourse && (
                <>
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-semibold mb-4 text-gray-700">
                      Offering Details
                    </h4>
                    
                    <div className="space-y-4">
                      {/* Offering Department */}
                      <div className="space-y-2">
                        <Label htmlFor="offeringDept" className="text-sm font-medium">
                          Offering Department <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={formData.department}

                          onValueChange={(value) => setFormData({ ...formData, department: value })}
                        >
                          <SelectTrigger id="offeringDept">
                            <SelectValue placeholder="Select department" />
                          </SelectTrigger>
                          <SelectContent className = "bg-black">
                            <SelectItem value="CSC">Computer Science & Engineering</SelectItem>
                            <SelectItem value="ECE">Electronics & Communication</SelectItem>
                            <SelectItem value="EE">Electrical Engineering</SelectItem>
                            <SelectItem value="ME">Mechanical Engineering</SelectItem>
                            <SelectItem value="CE">Civil Engineering</SelectItem>
                            <SelectItem value="MATH">Mathematics</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Semester */}
                      <div className="space-y-2">
                        <Label htmlFor="semester" className="text-sm font-medium">
                          Semester <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={formData.semester}
                          onValueChange={(value) => setFormData({ ...formData, semester: value })}
                        >
                          <SelectTrigger id="semester">
                            <SelectValue placeholder="Select semester" />
                          </SelectTrigger>
                          <SelectContent  className = "bg-black">
                            <SelectItem value="Spring 2026">Spring 2026 (Current)</SelectItem>
                            <SelectItem value="Fall 2026">Fall 2026 (Next)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Slot */}
                      <div className="space-y-2">
                        <Label htmlFor="slot" className="text-sm font-medium">
                          Time Slot <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={formData.slot}
                          onValueChange={(value) => setFormData({ ...formData, slot: value })}
                        >
                          <SelectTrigger id="slot">
                            <SelectValue placeholder="Select time slot" />
                          </SelectTrigger>
                          <SelectContent  className = "bg-black">
                            <SelectItem value="A">Slot A (Mon, Wed 9:00-10:30)</SelectItem>
                            <SelectItem value="B">Slot B (Tue, Thu 9:00-10:30)</SelectItem>
                            <SelectItem value="C">Slot C (Mon, Wed 11:00-12:30)</SelectItem>
                            <SelectItem value="D">Slot D (Tue, Thu 11:00-12:30)</SelectItem>
                            <SelectItem value="E">Slot E (Mon, Wed 14:00-15:30)</SelectItem>
                            <SelectItem value="F">Slot F (Tue, Thu 14:00-15:30)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Section (Optional) */}
                      <div className="space-y-2">
                        <Label htmlFor="section" className="text-sm font-medium">
                          Section <span className="text-gray-400">(Optional)</span>
                        </Label>
                        <Input
                          id="section"
                          value={formData.section || ""}
                          onChange={(e) => setFormData({ ...formData, section: e.target.value.toUpperCase() })}
                          placeholder="e.g. A, B, C"
                          maxLength={2}
                        />
                      </div>
                    </div>
                  </div>

                  {/* STEP 3: Assign Instructors */}
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-semibold mb-4 text-gray-700">
                      Assign Instructors
                    </h4>
                    {/* STEP 4: Enrollment Eligibility */}
<div className="border-t pt-4">
  <h4 className="text-sm font-semibold mb-4 text-gray-700">
    Enrollment Eligibility
  </h4>

  <div className="space-y-4">

    {/* Allowed Branches */}
    <div className="space-y-2">
      <Label>Allowed Branches</Label>
      <Select
        onValueChange={(value) =>
          setEnrollmentCriteria({
            ...enrollmentCriteria,
            allowedBranches:
              value === "ALL" ? undefined : [value],
          })
        }
      >
        <SelectTrigger>
          <SelectValue placeholder="All branches" />
        </SelectTrigger>
        <SelectContent  className = "bg-black">
          <SelectItem value="ALL">All Branches</SelectItem>
          <SelectItem value="CSE">CSE</SelectItem>
          <SelectItem value="ECE">ECE</SelectItem>
          <SelectItem value="EE">EE</SelectItem>
          <SelectItem value="ME">ME</SelectItem>
          <SelectItem value="CE">CE</SelectItem>
        </SelectContent>
      </Select>
      <p className="text-xs text-gray-500">
        Leave as “All Branches” to allow everyone
      </p>
    </div>

    {/* Allowed Entry Years */}
    <div className="space-y-2">
      <Label>Allowed Entry Years</Label>
      <div className="flex gap-2 flex-wrap">
        {[2021, 2022, 2023, 2024].map((year) => (
          <Button
            key={year}
            type="button"
            variant={
              enrollmentCriteria.allowedEntryYears?.includes(year)
                ? "default"
                : "outline"
            }
            size="sm"
            onClick={() => {
              const years =
                enrollmentCriteria.allowedEntryYears || [];

              setEnrollmentCriteria({
                ...enrollmentCriteria,
                allowedEntryYears: years.includes(year)
                  ? years.filter((y) => y !== year)
                  : [...years, year],
              });
            }}
          >
            {year}
          </Button>
        ))}
      </div>
      <p className="text-xs text-gray-500">
        Select one or more entry years (leave empty to allow all)
      </p>
    </div>
  </div>
</div>

                    <div className="space-y-4">
                      {/* Current User (Default Instructor & Coordinator) */}
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
                              <p className="text-xs text-gray-600">{currentUser.email}</p>
                            </div>
                          </div>
                          <div className="flex flex-col gap-1 items-end">
                            <Badge variant="default" className="bg-blue-600">Instructor</Badge>
                            <Badge variant="secondary" className="bg-indigo-100 text-indigo-700 border-indigo-200">
                              Coordinator
                            </Badge>
                          </div>
                        </div>
                        <p className="text-xs text-blue-700 mt-3 flex items-start gap-1">
                          <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" />
                          You will be assigned as both instructor and coordinator by default
                        </p>
                      </div>

                      {/* Add Additional Instructor */}
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">
                          Additional Instructor <span className="text-gray-400">(Optional)</span>
                        </Label>
                        <Select
                          value={formData.additionalInstructor}
                          onValueChange={(value) => setFormData({ ...formData, additionalInstructor: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select faculty member" />
                          </SelectTrigger>
                          <SelectContent  className = "bg-black">
                            <SelectItem value="none">None</SelectItem>
                            <SelectItem value="dr-sharma">Dr. Sharma (CSC)</SelectItem>
                            <SelectItem value="dr-gupta">Dr. Gupta (CSC)</SelectItem>
                            <SelectItem value="dr-verma">Dr. Verma (ECE)</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-500">
                          Add another faculty member as co-instructor for this course
                        </p>
                      </div>

                      {/* Show Additional Instructor if selected */}
                      {formData.additionalInstructor && formData.additionalInstructor !== "none" && (
                        <div className="bg-gray-50 rounded-lg p-3 border">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-gray-600" />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium">
                                {formData.additionalInstructor === "dr-sharma" && "Dr. Sharma"}
                                {formData.additionalInstructor === "dr-gupta" && "Dr. Gupta"}
                                {formData.additionalInstructor === "dr-verma" && "Dr. Verma"}
                              </p>
                              <p className="text-xs text-gray-500">Co-instructor</p>
                            </div>
                            <Badge variant="outline">Instructor</Badge>
                          </div>
                        </div>
                      )}

                      {/* Info Box about Coordinator */}
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div className="text-xs text-amber-800">
                          <p className="font-medium">About Course Coordinator</p>
                          <p className="mt-1">
                            The coordinator role will be assigned to you. If needed, HOD can reassign the coordinator after approval. Only one coordinator is allowed per course.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Approval Notice */}
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-800">
                      <p className="font-medium">HOD Approval Required</p>
                      <p className="text-xs mt-1">
                        This course offering will be sent to the HOD for approval before becoming available for enrollment.
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

            <DialogFooter className="gap-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setDialogOpen(false);
                  setFetchedCourse(null);
                  setFormData({});
                }}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSave}
                disabled={!fetchedCourse || !formData.department || !formData.semester || !formData.slot}
                className="min-w-[120px]"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Offering
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}