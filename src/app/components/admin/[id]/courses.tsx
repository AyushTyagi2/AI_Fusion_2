import { useState, useEffect } from "react";
import {
  Search,
  BookOpen,
  Award,
  Calendar,
  Building2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  User,
  Clock,
  FlaskConical,
  CheckSquare,
} from "lucide-react";

interface Course {
  id: number;
  code: string;
  name: string;
  credits: number;
  ltp: string;
  status: string;
  author_id?: number;
  frequency?: string;
  has_lab: boolean;
  prerequisites?: string;
  objectives?: string;
  created_by?: number;
  semester?: string | null;
  department?: string | null;
  description?: string | null;
}

interface CourseFormData {
  code: string;
  name: string;
  credits: string;
  ltp: string;
  status: string;
  author_id: string;
  frequency: string;
  has_lab: boolean;
  prerequisites: string;
  objectives: string;
  created_by: string;
}

const DEPARTMENTS = [
  "Computer Science",
  "Information Technology",
  "Electronics",
  "Electrical",
  "Mechanical",
  "Civil",
  "Mathematics",
  "Physics",
];

const COURSE_TYPES = [
  { value: "3-0-0", label: "3-0-0 (Theory Only)" },
  { value: "3-1-0", label: "3-1-0 (Theory + Tutorial)" },
  { value: "3-0-2", label: "3-0-2 (Theory + Lab)" },
  { value: "2-0-2", label: "2-0-2 (Theory + Lab)" },
  { value: "0-0-3", label: "0-0-3 (Lab Only)" },
];

const COURSE_STATUS = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
  { value: "Draft", label: "Draft" },
  { value: "Archived", label: "Archived" },
];

const FREQUENCY = [
  { value: "Every Semester", label: "Every Semester" },
  { value: "Odd Semester", label: "Odd Semester" },
  { value: "Even Semester", label: "Even Semester" },
  { value: "Annual", label: "Annual" },
];

const SEMESTERS = [
  { value: "I", label: "I" },
  { value: "II", label: "II" },
  { value: "III", label: "III" },
  { value: "IV", label: "IV" },
  { value: "V", label: "V" },
  { value: "VI", label: "VI" },
  { value: "VII", label: "VII" },
  { value: "VIII", label: "VIII" },
  { value: "Summer", label: "Summer" },
];

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSemester, setFilterSemester] = useState<string>("all");

  const [formData, setFormData] = useState<CourseFormData>({
    code: "",
    name: "",
    credits: "4",
    ltp: "",
    status: "Active",
    author_id: "",
    frequency: "",
    has_lab: false,
    prerequisites: "",
    objectives: "",
    created_by: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch("/api/courses");
      const data = await res.json();
      setCourses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.code.trim()) newErrors.code = "Course code is required";
    if (!formData.name.trim()) newErrors.name = "Course name is required";
    if (!formData.credits) newErrors.credits = "Credits are required";
    if (!formData.ltp) newErrors.ltp = "LTP structure is required";
    if (!formData.status) newErrors.status = "Status is required";
    if (!formData.frequency) newErrors.frequency = "Frequency is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof CourseFormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      setMessage({ type: "error", text: "Please fix the errors above" });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const payload = {
        code: formData.code.toUpperCase(),
        name: formData.name,
        credits: parseFloat(formData.credits),
        ltp: formData.ltp,
        status: formData.status,
        author_id: formData.author_id ? parseInt(formData.author_id) : null,
        frequency: formData.frequency,
        has_lab: formData.has_lab,
        prerequisites: formData.prerequisites || null,
        objectives: formData.objectives || null,
        created_by: formData.created_by ? parseInt(formData.created_by) : null,
      };

      const res = await fetch("/api/create_course", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create course");
      }

      setMessage({
        type: "success",
        text: `Course "${data.course.code}" created successfully! ✅`,
      });

      await fetchCourses();

      setTimeout(() => {
        handleClear();
      }, 1500);
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "An error occurred while creating the course",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFormData({
      code: "",
      name: "",
      credits: "4",
      ltp: "",
      status: "Active",
      author_id: "",
      frequency: "",
      has_lab: false,
      prerequisites: "",
      objectives: "",
      created_by: "",
    });
    setErrors({});
    setMessage(null);
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || course.status === filterStatus;
    const matchesSemester =
      filterSemester === "all" || course.semester === filterSemester;
    return matchesSearch && matchesStatus && matchesSemester;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-green-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-4 rounded-2xl shadow-lg">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-slate-800 tracking-tight">
              Course Management
            </h1>
            <p className="text-slate-600 mt-1">
              Create and manage courses in the catalog
            </p>
          </div>
        </div>

        {/* Messages */}
        {message && (
          <div
            className={`p-4 rounded-lg flex items-start gap-3 ${
              message.type === "success"
                ? "bg-green-50 border border-green-200"
                : "bg-red-50 border border-red-200"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            )}
            <p
              className={`text-sm font-medium ${
                message.type === "success" ? "text-green-800" : "text-red-800"
              }`}
            >
              {message.text}
            </p>
          </div>
        )}

        {/* Form Card */}
        <div className="p-8 border-0 shadow-lg bg-white/80 backdrop-blur-sm rounded-lg space-y-6">
          <div className="flex items-center gap-3 mb-4">
            <Plus className="w-6 h-6 text-green-600" />
            <h2 className="text-2xl font-bold text-slate-800">
              Add New Course
            </h2>
          </div>

          {/* Row 1: Code & name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">
                Course Code *
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) =>
                  handleInputChange("code", e.target.value.toUpperCase())
                }
                placeholder="e.g., CS210"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.code
                    ? "border-red-500 focus:ring-red-500"
                    : "border-slate-300 focus:ring-green-500"
                }`}
              />
              {errors.code && (
                <p className="text-sm text-red-600">{errors.code}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">
                Course name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="e.g., Compiler Design"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.name
                    ? "border-red-500 focus:ring-red-500"
                    : "border-slate-300 focus:ring-green-500"
                }`}
              />
              {errors.name && (
                <p className="text-sm text-red-600">{errors.name}</p>
              )}
            </div>
          </div>

          {/* Row 2: LTP & Credits */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">
                LTP Structure *
              </label>
              <select
                value={formData.ltp}
                onChange={(e) => handleInputChange("ltp", e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.ltp
                    ? "border-red-500 focus:ring-red-500"
                    : "border-slate-300 focus:ring-green-500"
                }`}
              >
                <option value="">Select LTP</option>
                {COURSE_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              {errors.ltp && (
                <p className="text-sm text-red-600">{errors.ltp}</p>
              )}
              <p className="text-xs text-slate-500">
                Lecture-Tutorial-Practical hours
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">
                Credits *
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={formData.credits}
                onChange={(e) => handleInputChange("credits", e.target.value)}
                placeholder="4"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.credits
                    ? "border-red-500 focus:ring-red-500"
                    : "border-slate-300 focus:ring-green-500"
                }`}
              />
              {errors.credits && (
                <p className="text-sm text-red-600">{errors.credits}</p>
              )}
            </div>
          </div>

          {/* Row 3: Status & Frequency */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">
                Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleInputChange("status", e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.status
                    ? "border-red-500 focus:ring-red-500"
                    : "border-slate-300 focus:ring-green-500"
                }`}
              >
                {COURSE_STATUS.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
              {errors.status && (
                <p className="text-sm text-red-600">{errors.status}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">
                Frequency *
              </label>
              <select
                value={formData.frequency}
                onChange={(e) => handleInputChange("frequency", e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.frequency
                    ? "border-red-500 focus:ring-red-500"
                    : "border-slate-300 focus:ring-green-500"
                }`}
              >
                <option value="">Select frequency</option>
                {FREQUENCY.map((freq) => (
                  <option key={freq.value} value={freq.value}>
                    {freq.label}
                  </option>
                ))}
              </select>
              {errors.frequency && (
                <p className="text-sm text-red-600">{errors.frequency}</p>
              )}
            </div>
          </div>

          {/* Row 4: Author ID & Created By */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">
                Author ID
              </label>
              <input
                type="number"
                value={formData.author_id}
                onChange={(e) => handleInputChange("author_id", e.target.value)}
                placeholder="Enter author ID"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition"
              />
              <p className="text-xs text-slate-500">
                Faculty/instructor ID who authored the course
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">
                Created By
              </label>
              <input
                type="number"
                value={formData.created_by}
                onChange={(e) => handleInputChange("created_by", e.target.value)}
                placeholder="Enter creator user ID"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition"
              />
              <p className="text-xs text-slate-500">
                User ID who created this record
              </p>
            </div>
          </div>

          {/* Has Lab Checkbox */}
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <input
              type="checkbox"
              id="has_lab"
              checked={formData.has_lab}
              onChange={(e) => handleInputChange("has_lab", e.target.checked)}
              className="w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500"
            />
            <label htmlFor="has_lab" className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
              <FlaskConical className="w-5 h-5 text-green-600" />
              Course has laboratory component
            </label>
          </div>

          {/* Prerequisites */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              Prerequisites
            </label>
            <input
              type="text"
              value={formData.prerequisites}
              onChange={(e) =>
                handleInputChange("prerequisites", e.target.value)
              }
              placeholder="e.g., CS101, CS203"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
            <p className="text-xs text-slate-500">
              Comma-separated course codes
            </p>
          </div>

          {/* Objectives */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              Course Objectives
            </label>
            <textarea
              value={formData.objectives}
              onChange={(e) =>
                handleInputChange("objectives", e.target.value)
              }
              placeholder="Enter course objectives and learning outcomes..."
              rows={4}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end pt-4">
            <button
              onClick={handleClear}
              className="px-6 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition"
            >
              Clear
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  Create Course
                </>
              )}
            </button>
          </div>
        </div>

        {/* Course List Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-800">
              Existing Courses
            </h2>
            <span className="text-sm text-slate-600">
              {filteredCourses.length} course(s)
            </span>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Status</option>
              {COURSE_STATUS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>

            <select
              value={filterSemester}
              onChange={(e) => setFilterSemester(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Semesters</option>
              {SEMESTERS.map((sem) => (
                <option key={sem.value} value={sem.value}>
                  Semester {sem.label}
                </option>
              ))}
            </select>
          </div>

          {/* Course Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition border border-slate-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">
                      {course.code}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      {course.name}
                    </p>
                  </div>
                  {course.status && (
                    <span
                      className={`px-2 py-1 text-xs rounded-full font-medium ${
                        course.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : course.status === "Inactive"
                          ? "bg-red-100 text-red-700"
                          : course.status === "Draft"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {course.status}
                    </span>
                  )}
                </div>

                <div className="space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    <span>{course.credits} Credits</span>
                    <span className="text-xs bg-slate-100 px-2 py-0.5 rounded">
                      {course.ltp}
                    </span>
                  </div>
                  {course.has_lab && (
                    <div className="flex items-center gap-2 text-green-600">
                      <FlaskConical className="w-4 h-4" />
                      <span>Has Lab</span>
                    </div>
                  )}
                  {course.frequency && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{course.frequency}</span>
                    </div>
                  )}
                  {course.semester && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Semester {course.semester}</span>
                    </div>
                  )}
                  {course.department && (
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      <span>{course.department}</span>
                    </div>
                  )}
                </div>

                {course.description && (
                  <p className="mt-3 text-sm text-slate-500 line-clamp-2">
                    {course.description}
                  </p>
                )}
              </div>
            ))}
          </div>

          {filteredCourses.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">No courses found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}