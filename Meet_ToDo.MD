# 🎓 Faculty Features - Course Management System

This document outlines the features and functionalities for the Faculty (Instructor) module in the Course Management System.

---

## ✅ COMPLETED FEATURES

### 1️⃣ Faculty Dashboard ("My Work")
Faculty can access their personalized dashboard with multiple views:
- ✅ **Courses Offered** - View all courses currently being offered
- ✅ **Courses Created** - Placeholder for created courses (can be dummy/ignored)

**Status:** Dashboard structure implemented with core views.

---

### 2️⃣ View Courses Offered
Faculty can see:
- ✅ All courses they are offering this semester
- ✅ Enrollment count per course
- ✅ Status (active, enrollment open, etc.)

**Status:** Fully functional course listing available.

---

### 👨‍🎓 Student Features

#### Course Discovery
Students can:
- ✅ See all courses offered in a semester
- ✅ Filter by Department
- ✅ Filter by Course
- ✅ Enroll / request enrollment
- ✅ Requests are routed to Faculty/Advisor

**Status:** Complete student course browsing and enrollment request system.

---

### 👩‍🏫 Advisor / Faculty Approval
Faculty dashboard includes:
- ✅ View enrollment requests for their courses
- ✅ See who requested which course
- ✅ **Bulk Operations** for handling large enrollment requests:
  - ✅ Select multiple students
  - ✅ Approve all
  - ✅ Reject all
  - ✅ Mixed approve/reject

**Status:** Full enrollment management with bulk operations implemented.

---

### 📊 Enrollment Management (Scaling)
System supports efficient enrollment handling:
- ✅ Search by Roll number, Name, Course
- ✅ Sort by Roll number, Name, Course, Status
- ✅ Filters: Approved/Pending/Rejected
- ✅ UI handles hundreds of rows
- ✅ Horizontal scrolling support
- ✅ No hidden columns

**Status:** Complete scalable enrollment management system.

---

## 🚧 PENDING FEATURES - TASK DISTRIBUTION

---

## 👨‍💻 AYUSH'S TASKS

### 3️⃣ Offer a Course for Enrollment (Core Feature) - HIGH PRIORITY

**This is the main priority feature to implement.**

#### Step 1 – Enter Course Code
- ⏳ Faculty types a course code (e.g., CS201)
- ⏳ System auto-populates:
  - Course title
  - L-T-P-S structure (Lecture-Tutorial-Practical-Self-study)
- ⏳ These fields are read-only (pre-approved data)

#### Step 2 – Select Offering Details
Faculty chooses:
- ⏳ Offering department
- ⏳ Semester (current or next)
- ⏳ Slot (time slot for the course)
- ⏳ Section (optional/redundant)

#### Step 3 – Assign Instructor(s)
- ⏳ Default: Logged-in faculty selected as instructor
- ⏳ Allow adding another faculty as instructor
- ⏳ Choose one Coordinator

**Rules:**
- ⏳ Only one coordinator allowed (system must enforce)
- ⏳ Supports cases where temporary faculty offers and actual instructor joins later

#### Step 4 – Save Course Offering
- ⏳ Save the course offering
- ⏳ Make course available for enrollment
- ⏳ Enable student eligibility configuration

---

### 4️⃣ Configure Eligible Students for the Course - HIGH PRIORITY

After saving a course offering, faculty must define eligibility:
- ⏳ Degree (BTech, MTech, etc.)
- ⏳ Department (e.g., CSC)
- ⏳ Program code
- ⏳ Entry year(s) - **Multiple years supported**

**Reason:** Students from older batches may need to retake due to medical or academic issues.

---

### 📥 Faculty Downloads - MEDIUM PRIORITY

Faculty should be able to download:
- ⏳ Student list for a course
- ⏳ Roll list
- ⏳ Enrollment list
- ⏳ Grade sheets

**Estimated Workload:** ~40% of pending work

---

## 👨‍💻 NISHANT'S TASKS

### 📝 Grade Upload System (Very Important) - HIGH PRIORITY

**Only Coordinator can upload grades.**

#### Step 1 – Select Parameters
- ⏳ Session (semester)
- ⏳ Course
- ⏳ Department (critical - same code can exist across departments)

#### Step 2 – Download Grade Template
- ⏳ System provides CSV with columns:
  - First Name
  - Last Name
  - Roll / Entry Number
  - Grade
  - Course Code

#### Step 3 – Upload Filled CSV
- ⏳ System validates:
  - Roll number matches
  - Name matches
  - Course matches
- ⏳ Catch wrong entries
- ⏳ Prevent corrupt uploads

**Critical Note:** "Grade upload is a serious exercise — users can make mistakes." Validation is mandatory.

---

### 5️⃣ HOD Approval Logic (Backend) - HIGH PRIORITY

Faculty cannot freely offer any course without approval.

**Approval Rules:**
- ⏳ Must go to HOD
- ⏳ Support two possible approval logics:
  1. HOD of faculty's department
  2. HOD of course's department

**System Requirements:**
- ⏳ Map course to department
- ⏳ Route approval accordingly
- ⏳ Handle approval conflicts

**Note:** System can simplify but must model this conflict resolution.

**Estimated Workload:** ~35% of pending work

---

## 👨‍💻 ARYAN'S TASKS

### 1️⃣ Faculty Dashboard - Remaining Views - MEDIUM PRIORITY

The following dashboard sections need implementation:
- ⏳ **Action Pending** - Tasks awaiting faculty action
- ⏳ **Enrollment Stats** - Analytics and statistics
- ⏳ **Upload Grades** - Grade submission interface
-   ✅**Advisor / Instructor Requests** - Manage incoming requests

---

### 📌 Action Pending Panel - MEDIUM PRIORITY

Faculty should see:
- ⏳ Courses waiting for approval
- ⏳ Enrollment approvals pending
- ⏳ Grade submission status
- ⏳ Advisor requests

---

### 🧑‍💼 Admin Role - LOWER PRIORITY

Admin capabilities:
- ⏳ See all course offerings across departments
- ⏳ Approve/reject course offerings
- ⏳ Manage roles and permissions

**Estimated Workload:** ~25% of pending work

---

## 📋 TEAM WORKLOAD SUMMARY

| Developer | Tasks | Priority Level | Estimated Load |
|-----------|-------|----------------|----------------|
| **Ayush** | Offer Course, Configure Students, Downloads | HIGH + MEDIUM | ~40% |
| **Nishant** | Grade Upload, HOD Approval Logic | HIGH | ~35% |
| **Aryan** | Dashboard Views, Action Panel, Admin Role | MEDIUM + LOW | ~25% |

---

## 🔄 TASK DEPENDENCIES

```
AYUSH (Offer Course) 
    ↓
NISHANT (HOD Approval) → ARYAN (Action Panel)
    ↓
NISHANT (Grade Upload) → ARYAN (Dashboard - Upload Grades View)
    ↓
AYUSH (Downloads) → Works with all completed features
```

---

## 📋 Development Priority (Team View)

### Sprint 1 (High Priority - Start Here)
- **Ayush:** Offer a Course for Enrollment (Steps 1-4)
- **Ayush:** Configure Eligible Students
- **Nishant:** Grade Upload System
- **Nishant:** HOD Approval Logic

### Sprint 2 (Medium Priority)
- **Ayush:** Faculty Downloads
- **Aryan:** Action Pending Panel
- **Aryan:** Dashboard Remaining Views

### Sprint 3 (Lower Priority)
- **Aryan:** Admin Role Enhancements

---

## 🔑 Key System Requirements

### Data Integrity
- ✅ Enrollment management supports hundreds of students
- ⏳ Grade upload has strict validation
- ⏳ Course-department mapping is accurate

### User Experience
- ✅ Bulk operations for efficiency
- ✅ Clear filtering and sorting
- ⏳ Intuitive course offering workflow

### Security & Permissions
- ⏳ Only coordinators can upload grades
- ⏳ HOD approval required for course offerings
- ⏳ Role-based access control

---

## 📝 Notes

- Branch `nishant/advisor` contains completed advisor approval features
- System must handle edge cases (retakes, multiple batches, department conflicts)
- UI must scale to handle large datasets (hundreds of enrollment requests)
- All critical operations require validation and error handling

---

## 🤝 Contributing

When implementing features:
1. Follow the step-by-step workflow defined above
2. Implement proper validation (especially for grades)
3. Test with realistic data volumes
4. Ensure role-based access is enforced
5. Update this README when features are completed

---

**Last Updated:** January 2026