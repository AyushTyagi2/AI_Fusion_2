"use client";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Card } from "./ui/card";
import { Plus, Search, Edit, Trash2, BookOpen, Filter } from "lucide-react";
import { Badge } from "./ui/badge";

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


function getUuidFromJwt(): string | null {
  if (typeof window === "undefined") return null;

  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(atob(payload));
    return decoded.uuid ?? null;
  } catch (err) {
    console.error("Invalid JWT", err);
    return null;
  }
}

export function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterSemester, setFilterSemester] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState<Partial<Course>>({});
  
  const handleEnrollmentType = async (
  course: Course,
  enrollmentType: string
) => {
  try {
    const res = await fetch("/api/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseCode: course.code
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Enrollment failed");
    }

    alert("Enrollment successful ✅");
    console.log("Enrollment:", data);
  } catch (err: any) {
    alert(err.message);
    console.error(err);
  }
};


  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.department.toLowerCase().includes(searchTerm.toLowerCase());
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

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData(course);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this course?")) {
      setCourses(courses.filter((c) => c.id !== id));
    }
  };

  useEffect(() => {
  async function fetchCourses() {
    try {
      const res = await fetch("/api/courses");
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
    if (editingCourse) {
      // (we’ll wire PUT later)
      alert("Edit coming next");
      return;
    }

    const payload = {
      code: formData.code,
      name: formData.name,
      credits: formData.credits,
      department: formData.department,
      semester: formData.semester,
      description: formData.description,
    };

    const res = await fetch("/api/create_course", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to create course");
    }

    // 🔁 Re-fetch courses from DB
    const refresh = await fetch("/api/courses");
    const data = await refresh.json();
    setCourses(Array.isArray(data) ? data : []);

    setDialogOpen(false);
  } catch (err: any) {
    alert(err.message);
  }
};


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-green-500 p-3 rounded-lg">
            <BookOpen className="size-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Courses</h1>
            <p className="text-slate-600">Manage course catalog and offerings</p>
          </div>
        </div>
        <Button onClick={handleAdd} className="bg-green-600 hover:bg-green-700">
          <Plus className="size-4 mr-2" />
          Add Course
        </Button>
      </div>

      {/* Search and Filters */}
      <Card className="p-4 border border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <Input
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="size-4 text-slate-500" />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger>
                <SelectValue placeholder="Course Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Mandatory">Mandatory</SelectItem>
                <SelectItem value="Elective">Elective</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Select value={filterSemester} onValueChange={setFilterSemester}>
              <SelectTrigger>
                <SelectValue placeholder="Semester" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Semesters</SelectItem>
                <SelectItem value="Fall">Fall</SelectItem>
                <SelectItem value="Spring">Spring</SelectItem>
                <SelectItem value="Summer">Summer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Courses Table */}
      <Card className="border border-slate-200">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-slate-50 text-slate-900">
                <TableHead className="hover:bg-slate-50 text-slate-900">Code</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Course Name</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Credits</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Type</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Semester</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Department</TableHead>
                
                <TableHead className="text-right hover:bg-slate-50 text-slate-900">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCourses.map((course) => (
                <TableRow key={course.id} className="hover:bg-slate-50 text-slate-900">
                  <TableCell className="font-medium">{course.code}</TableCell>
                  <TableCell className="hover:bg-slate-50 text-slate-900">{course.name}</TableCell>
                  <TableCell className="hover:bg-slate-50 text-slate-900">{course.credits}</TableCell>
                  <TableCell className="hover:bg-slate-50 text-slate-900">
                    <Badge
                      variant={
                        course.type === "Mandatory" ? "default" : "secondary"
                      }
                      className={
                        course.type === "Mandatory"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-amber-100 text-amber-700"
                      }
                    >
                      {course.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="hover:bg-slate-50 text-slate-900">{course.semester}</TableCell>
                  <TableCell className="hover:bg-slate-50 text-slate-900">{course.department}</TableCell>
                 
<TableCell className="text-right">
  <div className="flex justify-end gap-2">
    <Select onValueChange={(value) => handleEnrollmentType(course, value)}>
      <SelectTrigger className="w-[140px] h-8 text-sm  border-slate-300">
        <SelectValue placeholder="Enroll Type" className="bg-black" />
      </SelectTrigger>
      <SelectContent className="bg-black">
        <SelectItem value="credit">Credit</SelectItem>
        <SelectItem value="credit-minor">Credit + Minor</SelectItem>
        <SelectItem value="credit-concentration">Credit + Concentration</SelectItem>
        <SelectItem value="audit">Audit</SelectItem>
      </SelectContent>
    </Select>
    <Button
      variant="ghost"
      size="sm"
      onClick={() => handleEdit(course)}
      className="hover:bg-blue-50 h-8 w-8 p-0"
    >
      <Edit className="size-4 text-slate-600" />
    </Button>
    <Button
      variant="ghost"
      size="sm"
      onClick={() => handleDelete(course.id)}
      className="hover:bg-red-50 text-red-600 h-8 w-8 p-0"
    >
      <Trash2 className="size-4" />
    </Button>
  </div>
</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingCourse ? "Edit Course" : "Add New Course"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="code">Course Code</Label>
              <Input
                id="code"
                value={formData.code || ""}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                placeholder="e.g., CS101"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Course Name</Label>
              <Input
                id="name"
                value={formData.name || ""}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Introduction to Programming"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="credits">Credits</Label>
              <Input
                id="credits"
                type="number"
                value={formData.credits || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    credits: parseInt(e.target.value) || 0,
                  })
                }
                placeholder="e.g., 4"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Course Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) =>
                  setFormData({ ...formData, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mandatory">Mandatory</SelectItem>
                  <SelectItem value="Elective">Elective</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="semester">Semester</Label>
              <Select
                value={formData.semester}
                onValueChange={(value) =>
                  setFormData({ ...formData, semester: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Fall">Fall</SelectItem>
                  <SelectItem value="Spring">Spring</SelectItem>
                  <SelectItem value="Summer">Summer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={formData.department || ""}
                onChange={(e) =>
                  setFormData({ ...formData, department: e.target.value })
                }
                placeholder="e.g., Computer Science"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minAttendance">Minimum Attendance (%)</Label>
              <Input
                id="minAttendance"
                type="number"
                value={formData.minAttendance || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    minAttendance: parseInt(e.target.value) || 75,
                  })
                }
                placeholder="e.g., 75"
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Course description..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
              {editingCourse ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
