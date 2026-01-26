"use client";
import { useMemo, useState } from "react";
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
import { Plus, Search, CheckSquare, AlertCircle } from "lucide-react";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";

interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  courseCode: string;
  courseName: string;
  totalClasses: number;
  attendedClasses: number;
  attendancePercentage: number;
  lastUpdated: string;
  status: string;
}

const mockAttendance: AttendanceRecord[] = [
  {
    id: "1",
    studentId: "2022-CS-001",
    studentName: "Alice Johnson",
    courseCode: "CS201",
    courseName: "Data Structures and Algorithms",
    totalClasses: 30,
    attendedClasses: 28,
    attendancePercentage: 93.3,
    lastUpdated: "2026-01-08",
    status: "Good",
  },
  {
    id: "2",
    studentId: "2023-CS-045",
    studentName: "Bob Smith",
    courseCode: "CS101",
    courseName: "Introduction to Programming",
    totalClasses: 25,
    attendedClasses: 18,
    attendancePercentage: 72.0,
    lastUpdated: "2026-01-08",
    status: "Warning",
  },
  {
    id: "3",
    studentId: "2021-MSDS-012",
    studentName: "Carol Williams",
    courseCode: "CS301",
    courseName: "Machine Learning",
    totalClasses: 28,
    attendedClasses: 27,
    attendancePercentage: 96.4,
    lastUpdated: "2026-01-08",
    status: "Good",
  },
  {
    id: "4",
    studentId: "2024-CS-089",
    studentName: "David Brown",
    courseCode: "CS101",
    courseName: "Introduction to Programming",
    totalClasses: 25,
    attendedClasses: 16,
    attendancePercentage: 64.0,
    lastUpdated: "2026-01-08",
    status: "Critical",
  },
  {
    id: "5",
    studentId: "2022-BTE-034",
    studentName: "Emma Davis",
    courseCode: "EE201",
    courseName: "Digital Electronics",
    totalClasses: 32,
    attendedClasses: 30,
    attendancePercentage: 93.8,
    lastUpdated: "2026-01-08",
    status: "Good",
  },
];

export function Attendance() {
  const [attendance, setAttendance] =
    useState<AttendanceRecord[]>(mockAttendance);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<AttendanceRecord>>({});

  const filteredAttendance = useMemo(() => {
    return attendance.filter((record) => {
      const matchesSearch =
        record.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.courseName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        filterStatus === "all" || record.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [attendance, searchTerm, filterStatus]);

  const handleAdd = () => {
    setFormData({});
    setDialogOpen(true);
  };

  const handleSave = () => {
    const attended = formData.attendedClasses || 0;
    const total = formData.totalClasses || 0;
    const percentage = total > 0 ? (attended / total) * 100 : 0;

    let status = "Good";
    if (percentage < 70) status = "Critical";
    else if (percentage < 80) status = "Warning";

    const newRecord: AttendanceRecord = {
      id: Date.now().toString(),
      studentId: formData.studentId || "",
      studentName: formData.studentName || "",
      courseCode: formData.courseCode || "",
      courseName: formData.courseName || "",
      totalClasses: total,
      attendedClasses: attended,
      attendancePercentage: parseFloat(percentage.toFixed(1)),
      lastUpdated: new Date().toISOString().split("T")[0],
      status,
    };

    setAttendance([...attendance, newRecord]);
    setDialogOpen(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Good":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
      case "Warning":
        return "bg-amber-50 text-amber-700 border border-amber-200";
      case "Critical":
        return "bg-rose-50 text-rose-700 border border-rose-200";
      default:
        return "bg-slate-50 text-slate-700 border border-slate-200";
    }
  };

  const getStatusDot = (status: string) => {
    switch (status) {
      case "Good":
        return "bg-emerald-500";
      case "Warning":
        return "bg-amber-500";
      case "Critical":
        return "bg-rose-500";
      default:
        return "bg-slate-400";
    }
  };

  const getProgressTrack = (percentage: number) => {
    if (percentage >= 80) return "bg-emerald-500";
    if (percentage >= 70) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border border-slate-200 bg-gradient-to-r from-teal-50 via-white to-white">
        <div className="p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl p-3 bg-teal-600 shadow-sm">
              <CheckSquare className="size-6 text-white" />
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                Attendance Dashboard
              </h1>
              <p className="text-slate-600">
                Track student presence and identify low attendance quickly.
              </p>
            </div>
          </div>

          <Button
            onClick={handleAdd}
            className="bg-teal-600 hover:bg-teal-700 shadow-sm"
          >
            <Plus className="size-4 mr-2" />
            Add Record
          </Button>
        </div>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 border border-slate-200 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">Good Standing</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {attendance.filter((a) => a.status === "Good").length}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Above 80% attendance
              </p>
            </div>

            <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100">
              <CheckSquare className="size-6 text-emerald-600" />
            </div>
          </div>
        </Card>

        <Card className="p-5 border border-slate-200 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">Needs Attention</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {attendance.filter((a) => a.status === "Warning").length}
              </p>
              <p className="text-xs text-slate-500 mt-1">Between 70%–80%</p>
            </div>

            <div className="bg-amber-50 p-3 rounded-2xl border border-amber-100">
              <AlertCircle className="size-6 text-amber-600" />
            </div>
          </div>
        </Card>

        <Card className="p-5 border border-slate-200 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">Critical</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {attendance.filter((a) => a.status === "Critical").length}
              </p>
              <p className="text-xs text-slate-500 mt-1">Below 70%</p>
            </div>

            <div className="bg-rose-50 p-3 rounded-2xl border border-rose-100">
              <AlertCircle className="size-6 text-rose-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className="p-4 border border-slate-200">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-900" />
            <Input
              placeholder="Search by student, ID, course code, course name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-slate-50/60 border-slate-900 focus-visible:ring-teal-500 text-black"
            />
          </div>

          <div className="w-full md:w-[220px]">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="bg-slate-50/60 border-slate-200 focus:ring-teal-500 text-black">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent className = "bg-white text-slate-900">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Good">Good</SelectItem>
                <SelectItem value="Warning">Warning</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <span className="font-medium">{filteredAttendance.length}</span>{" "}
            record(s)
          </span>
          <span className="hidden sm:block">
            Tip: Use course code like <span className="font-medium">CS101</span>
          </span>
        </div>
      </Card>

      {/* Attendance Table */}
      <Card className="border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-white z-10">
              <TableRow className="bg-slate-50">
                <TableHead className="text-slate-700">Student</TableHead>
                <TableHead className="text-slate-700">Course</TableHead>
                <TableHead className="text-slate-700">Classes</TableHead>
                <TableHead className="text-slate-700">Attendance</TableHead>
                <TableHead className="text-slate-700">Status</TableHead>
                <TableHead className="text-slate-700">Last Updated</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredAttendance.map((record) => (
                <TableRow
                  key={record.id}
                  className="hover:bg-teal-50/40 transition-colors"
                >
                  <TableCell className="py-4">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900">
                        {record.studentName}
                      </span>
                      <span className="text-xs text-slate-500">
                        {record.studentId}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="border-slate-900 text-black">
                          {record.courseCode}
                        </Badge>
                        <span className="text-xs text-slate-900">
                          {record.courseName}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <span className="text-sm text-slate-700 font-medium">
                      {record.attendedClasses}/{record.totalClasses}
                    </span>
                  </TableCell>

                  <TableCell className="py-4">
                    <div className="min-w-[180px] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">
                          {record.attendancePercentage.toFixed(1)}%
                        </span>
                        <span className="text-xs text-slate-500">
                          {(record.totalClasses - record.attendedClasses) > 0
                            ? `${record.totalClasses - record.attendedClasses} missed`
                            : "Perfect"}
                        </span>
                      </div>

                      <div className="relative">
                        <Progress
                          value={record.attendancePercentage}
                          className="h-2 bg-slate-100"
                        />
                        {/* overlay color hint (doesn't change Progress component internals) */}
                        <div
                          className={`absolute inset-0 h-2 rounded-full opacity-20 ${getProgressTrack(
                            record.attendancePercentage
                          )}`}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, record.attendancePercentage)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <Badge className={`${getStatusBadge(record.status)} gap-2`}>
                      <span
                        className={`inline-block size-2 rounded-full ${getStatusDot(
                          record.status
                        )}`}
                      />
                      {record.status}
                    </Badge>
                  </TableCell>

                  <TableCell className="py-4">
                    <span className="text-sm text-slate-600">
                      {new Date(record.lastUpdated).toLocaleDateString()}
                    </span>
                  </TableCell>
                </TableRow>
              ))}

              {filteredAttendance.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-500">
                      <div className="size-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                        <Search className="size-5" />
                      </div>
                      <p className="font-medium text-slate-700">
                        No records found
                      </p>
                      <p className="text-sm">
                        Try changing your search or filter.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Add Attendance Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900">
              Add Attendance Record
            </DialogTitle>
            <p className="text-sm text-slate-500">
              Enter the student and class information. Status updates
              automatically.
            </p>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="studentId" className="text-slate-700">
                Student ID
              </Label>
              <Input
                id="studentId"
                value={formData.studentId || ""}
                onChange={(e) =>
                  setFormData({ ...formData, studentId: e.target.value })
                }
                placeholder="e.g., 2024-CS-001"
                className="bg-slate-50/60 border-slate-200 focus-visible:ring-teal-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="studentName" className="text-slate-700">
                Student Name
              </Label>
              <Input
                id="studentName"
                value={formData.studentName || ""}
                onChange={(e) =>
                  setFormData({ ...formData, studentName: e.target.value })
                }
                placeholder="e.g., John Doe"
                className="bg-slate-50/60 border-slate-200 focus-visible:ring-teal-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="courseCode" className="text-slate-700">
                Course Code
              </Label>
              <Input
                id="courseCode"
                value={formData.courseCode || ""}
                onChange={(e) =>
                  setFormData({ ...formData, courseCode: e.target.value })
                }
                placeholder="e.g., CS101"
                className="bg-slate-50/60 border-slate-200 focus-visible:ring-teal-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="courseName" className="text-slate-700">
                Course Name
              </Label>
              <Input
                id="courseName"
                value={formData.courseName || ""}
                onChange={(e) =>
                  setFormData({ ...formData, courseName: e.target.value })
                }
                placeholder="e.g., Introduction to Programming"
                className="bg-slate-50/60 border-slate-200 focus-visible:ring-teal-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="totalClasses" className="text-slate-700">
                Total Classes
              </Label>
              <Input
                id="totalClasses"
                type="number"
                value={formData.totalClasses || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    totalClasses: parseInt(e.target.value) || 0,
                  })
                }
                placeholder="e.g., 30"
                className="bg-slate-50/60 border-slate-200 focus-visible:ring-teal-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="attendedClasses" className="text-slate-700">
                Attended Classes
              </Label>
              <Input
                id="attendedClasses"
                type="number"
                value={formData.attendedClasses || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    attendedClasses: parseInt(e.target.value) || 0,
                  })
                }
                placeholder="e.g., 28"
                className="bg-slate-50/60 border-slate-200 focus-visible:ring-teal-500"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="border-slate-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-teal-600 hover:bg-teal-700 shadow-sm"
            >
              Create Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
