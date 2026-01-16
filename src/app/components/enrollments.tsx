
"use client";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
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
import { Plus, Search,Edit, Trash2, ClipboardList } from "lucide-react";
import { Badge } from "./ui/badge";

interface Enrollment {
  id: string;
  studentId: string;
  studentName: string;
  courseCode: string;
  courseName: string;
  semester: string;
  year: number;
  enrollmentDate: string;
  status: string;
  grade?: string;
}


export function Enrollments() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSemester, setFilterSemester] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Enrollment>>({});
  const getStudentId = () => {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem("studentId");
};

  const filteredEnrollments = enrollments.filter((enrollment) => {
    const matchesSearch =
      enrollment.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.courseName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "all" || enrollment.status === filterStatus;
    const matchesSemester =
      filterSemester === "all" || enrollment.semester === filterSemester;
    return matchesSearch && matchesStatus && matchesSemester;
  });

  const handleAdd = () => {
    setFormData({});
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this enrollment?")) {
      setEnrollments(enrollments.filter((e) => e.id !== id));
    }
  };


  useEffect(() => {
  async function fetchEnrollments() {
    const studentId = getStudentId();
    if (!studentId) return;

    try {
      const res = await fetch(`/api/enrollments?studentId=${studentId}`);
      const data = await res.json();
      console.log("API DATA:", data);
      setEnrollments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load enrollments", err);
      setEnrollments([]);
    }
  }

  fetchEnrollments();
}, []);


  const handleSave = () => {
    const newEnrollment: Enrollment = {
      id: Date.now().toString(),
      studentId: formData.studentId || "",
      studentName: formData.studentName || "",
      courseCode: formData.courseCode || "",
      courseName: formData.courseName || "",
      semester: formData.semester || "",
      year: formData.year || new Date().getFullYear(),
      enrollmentDate:
        formData.enrollmentDate || new Date().toISOString().split("T")[0],
      status: formData.status || "Active",
      grade: formData.grade,
    };
    setEnrollments([...enrollments, newEnrollment]);
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500 p-3 rounded-lg">
            <ClipboardList className="size-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Enrollments</h1>
            <p className="text-slate-600">Manage student course enrollments</p>
          </div>
        </div>
        
      </div>

      {/* Search and Filters */}
      <Card className="p-4 border border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <Input
                placeholder="Search enrollments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Dropped">Dropped</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Select value={filterSemester} onValueChange={setFilterSemester}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by Semester" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Semesters</SelectItem>
                <SelectItem value="Spring">Spring</SelectItem>
                <SelectItem value="Fall">Fall</SelectItem>
                <SelectItem value="Summer">Summer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Enrollments Table */}
      <Card className="border border-slate-200">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="hover:bg-slate-50 text-slate-900">Student ID</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Student Name</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Course Code</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Course Name</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Semester</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Year</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Status</TableHead>
                <TableHead className="hover:bg-slate-50 text-slate-900">Grade</TableHead>
                <TableHead className="text-right hover:bg-slate-50 text-slate-900">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEnrollments.map((enrollment) => (
                <TableRow key={enrollment.id} className="hover:bg-slate-50 text-slate-900">
                  <TableCell className="font-medium">
                    {enrollment.studentId}
                  </TableCell>
                  <TableCell>{enrollment.studentName}</TableCell>
                  <TableCell>
                    <Badge variant="outline"  className="hover:bg-slate-50 text-slate-900" >{enrollment.courseCode}</Badge>
                  </TableCell>
                  <TableCell>{enrollment.courseName}</TableCell>
                  <TableCell>{enrollment.semester}</TableCell>
                  <TableCell>{enrollment.year}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        enrollment.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : enrollment.status === "Completed"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-red-100 text-red-700"
                      }
                    >
                      {enrollment.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
  <div className="flex justify-end gap-2">
    <Select onValueChange={(value) => handleEnrollmentType(course.id, value)}>
      <SelectTrigger className="w-35 h-8 text-sm  border-slate-300">
        <SelectValue placeholder="Enroll Type" className="bg-black" />
      </SelectTrigger>
      <SelectContent className="bg-black">
        <SelectItem value="Drop">Drop</SelectItem>
        <SelectItem value="Withdraw">Withdraw</SelectItem>
      </SelectContent>
    </Select>
    
  </div>
</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Add Enrollment Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Enrollment</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="studentId">Student ID</Label>
              <Input
                id="studentId"
                value={formData.studentId || ""}
                onChange={(e) =>
                  setFormData({ ...formData, studentId: e.target.value })
                }
                placeholder="e.g., 2024-CS-001"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="studentName">Student Name</Label>
              <Input
                id="studentName"
                value={formData.studentName || ""}
                onChange={(e) =>
                  setFormData({ ...formData, studentName: e.target.value })
                }
                placeholder="e.g., John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="courseCode">Course Code</Label>
              <Input
                id="courseCode"
                value={formData.courseCode || ""}
                onChange={(e) =>
                  setFormData({ ...formData, courseCode: e.target.value })
                }
                placeholder="e.g., CS101"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="courseName">Course Name</Label>
              <Input
                id="courseName"
                value={formData.courseName || ""}
                onChange={(e) =>
                  setFormData({ ...formData, courseName: e.target.value })
                }
                placeholder="e.g., Introduction to Programming"
              />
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
                  <SelectItem value="Spring">Spring</SelectItem>
                  <SelectItem value="Fall">Fall</SelectItem>
                  <SelectItem value="Summer">Summer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                type="number"
                value={formData.year || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    year: parseInt(e.target.value) || 2026,
                  })
                }
                placeholder="2026"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="enrollmentDate">Enrollment Date</Label>
              <Input
                id="enrollmentDate"
                type="date"
                value={formData.enrollmentDate || ""}
                onChange={(e) =>
                  setFormData({ ...formData, enrollmentDate: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) =>
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Dropped">Dropped</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
