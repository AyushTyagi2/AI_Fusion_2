"use client";
import { useState, useEffect } from "react";
import { DashboardLayout } from "./dashboard-layout";
import { Overview } from "../../components/overview";
<<<<<<< HEAD
import Courses  from "../../components/instructor/Instructor_courses";
import { Instructors } from "../../components/admin/[id]/instructors";
import  Enrollments  from "../../components/advisor/adv_enrollment";
import { Attendance } from "../../components/attendance";
import { Analytics } from "../../components/analytics";
import CoursePage from "../../components/instructor/coursepage";
=======
import Courses from "../../components/instructor/Instructor_courses";
import { Instructors } from "../../components/admin/instructors";
import Enrollments from "../../components/advisor/adv_enrollment";
import { Attendance } from "../../components/attendance";
import { Analytics } from "../../components/analytics";
import CoursePage from "../../components/advisor/coursepage";
>>>>>>> c73adba6855e39d646d663bf6cc1208831aaea06

type Page =
  | "overview"
  | "courses"
  | "instructors"
  | "enrollments"
  | "attendance"
  | "analytics"
  | "coursepage";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>("overview");
  
  // NEW: Lifted state for the selected course
  const [selectedCourse, setSelectedCourse] = useState<{ code: string; name: string } | null>(null);

  // Load persisted course from session on mount (to handle page refreshes)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const cachedCode = sessionStorage.getItem("currentCourseCode");
      const cachedName = sessionStorage.getItem("currentCourseName");
      if (cachedCode && cachedName) {
        setSelectedCourse({ code: cachedCode, name: cachedName });
      }
    }
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentPage("overview");
    sessionStorage.clear(); // Good practice to clear session on logout
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
  };

  // NEW: Handler to update state and persist to session
  const handleCourseSelect = (code: string, name: string) => {
    setSelectedCourse({ code, name });
    sessionStorage.setItem("currentCourseCode", code);
    sessionStorage.setItem("currentCourseName", name);
    setCurrentPage("coursepage"); // Auto-navigate to course page
  };

  const renderPage = () => {
    switch (currentPage) {
      case "overview":
        return <Overview />;
      case "coursepage":
        // NEW: Pass the selected course data as props
        return <CoursePage courseData={selectedCourse} />;
      case "courses":
        return <Courses />;
      case "instructors":
        return <Instructors />;
      case "enrollments":
        return <Enrollments />;
      case "attendance":
        return <Attendance />;
      case "analytics":
        return <Analytics />;
      default:
        return <Overview />;
    }
  };

  return (
    <DashboardLayout
      currentPage={currentPage}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
      onCourseSelect={handleCourseSelect} // NEW: Pass handler to layout
    >
      {renderPage()}
    </DashboardLayout>
  );
}