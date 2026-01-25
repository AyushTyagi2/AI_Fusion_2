"use client";
import { useState, useEffect} from "react";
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
import { Plus, Search, Edit, Trash2, BookOpen, Filter, Award, Calendar, Building2 } from "lucide-react";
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

  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterSemester, setFilterSemester] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState<Partial<Course>>({});
  
  
const [fetchedCourse, setFetchedCourse] = useState<Course | null>(null);
const router = useRouter(); // ✅ hook here

  const pusher = (code: string) => {
    sessionStorage.setItem("CourseCode", code);
    router.push(`/course/${encodeURIComponent(code)}`);
  };
  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (course.department && course.department.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === "all" || course.type === filterType;
    const matchesSemester =
      filterSemester === "all" || course.semester === filterSemester;
    return matchesSearch && matchesType && matchesSemester;
  });

  const handleAdd = () => {
    setEditingCourse(null);
    setFormData({});
    setDialogOpen(true);
  };
const handleFetch = async () => {
  try {
    const res = await fetch(`/api/course_by_code?code=${formData.code}`);
    const data = await res.json();

    if (!res.ok) throw new Error(data.error);

    setFetchedCourse(data);
  } catch (err: any) {
    alert(err.message);
    setFetchedCourse(null);
  }
};

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData(course);
    setDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this course?")) {
      setCourses(courses.filter((c) => c.id !== id));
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

    const res = await fetch("/api/instructor/create_course_instructor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseCode: formData.code,
        instructorId
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error);
    }

    // Reload instructor courses
    const refresh = await fetch(
      `/api/instructor_courses?instructorId=${encodeURIComponent(instructorId)}`
    );
    const data = await refresh.json();
    setCourses(data);

    setDialogOpen(false);
  } catch (err: any) {
    alert(err.message);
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
            Add Course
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
                  className="
                  pl-10 
                  border-black 
                  text-black 
                  placeholder:text-black 
                  focus-visible:ring-0 
                  focus-visible:ring-offset-0
                "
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
        {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              {editingCourse ? "Edit Course" : "Add New Course"}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Course Code Input with Fetch */}
            <div className="space-y-2">
              <Label htmlFor="courseCode" className="text-sm font-medium">
                Course Code
              </Label>
              <div className="flex gap-2">
                <Input
                  id="courseCode"
                  value={formData.code || ""}
                  onChange={(e) => setFormData({ code: e.target.value.toUpperCase() })}
                  placeholder="e.g. CS204, MATH101"
                  className="flex-1"
                />
                <Button 
                  onClick={handleFetch}
                  variant="outline"
                  className="shrink-0"
                  disabled={!formData.code}
                >
                  <Search className="w-4 h-4 mr-2" />
                  Fetch
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                Enter a course code and click Fetch to retrieve course details
              </p>
            </div>

            {/* Fetched Course Preview */}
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
                  <Badge variant="secondary" className="shrink-0">
                    {fetchedCourse.credits} Credits
                  </Badge>
                </div>
                
                {fetchedCourse.department && (
                  <div className="flex items-center text-sm text-blue-800">
                    <Building2 className="w-4 h-4 mr-2" />
                    {fetchedCourse.department}
                  </div>
                )}
                
                {fetchedCourse.semester && (
                  <div className="flex items-center text-sm text-blue-800">
                    <Calendar className="w-4 h-4 mr-2" />
                    Semester {fetchedCourse.semester}
                  </div>
                )}
                
                {fetchedCourse.type && (
                  <Badge variant="outline" className="text-blue-700 border-blue-300">
                    {fetchedCourse.type}
                  </Badge>
                )}
                
                {fetchedCourse.description && (
                  <p className="text-sm text-blue-800 mt-2 pt-2 border-t border-blue-200">
                    {fetchedCourse.description}
                  </p>
                )}
              </div>
            )}
            
            {/* No Results Message */}
            {formData.code && !fetchedCourse && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                <BookOpen className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-600">
                  Click "Fetch" to search for this course
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => {
                setDialogOpen(false);
                setFetchedCourse(null);
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              disabled={!fetchedCourse}
              className="min-w-[100px]"
            >
              {editingCourse ? "Update Course" : "Add Course"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
           </div>
    </div>
  );
}