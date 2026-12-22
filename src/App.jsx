import React, { useState, useEffect } from "react";

import Dashboard from "./pages/dashboard";
import Student from "./pages/Student";
import StudentDetails from "./pages/StudentDetails";
import Attendance from "./pages/Attendence";
import Teacher from "./pages/Teacher";
import Course from "./pages/Courses";
import Settings from "./pages/Setting";

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  Settings as SettingsIcon,
  Search,
  Bell,
  TrendingUp,
  Menu,
  X,
  Trash2,
  Edit,
  Eye
} from "lucide-react";

import "./App.css";

// RENDER BACKEND URL
const SERVER_URL = "https://student-management-backend-b9yc.onrender.com";
const API_URL = `${SERVER_URL}/students`;
const STUDENTS_PER_PAGE = 5;

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  // THEME STATE
  const [theme, setTheme] = useState("light");

  // STUDENT STATES
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [courseFilter, setCourseFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  // ATTENDANCE STATES
  const [attendanceDate, setAttendanceDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  });

  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceSaving, setAttendanceSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    course: "",
    address: "",
    status: "Active"
  });

  // LOAD THEME FROM DATABASE
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const response = await fetch(`${SERVER_URL}/settings`);

        if (!response.ok) {
          throw new Error("Theme settings load failed");
        }

        const data = await response.json();

        const availableThemes = [
          "light",
          "dark",
          "blue",
          "red",
          "orange",
          "green",
          "purple",
          "teal"
        ];

        const savedTheme = availableThemes.includes(data.theme)
          ? data.theme
          : "light";

        setTheme(savedTheme);

      } catch (error) {
        console.error("Theme load error:", error);
      }
    };

    loadTheme();
  }, []);

  // APPLY THEME TO COMPLETE APPLICATION
  useEffect(() => {
    const availableThemes = [
      "light",
      "dark",
      "blue",
      "red",
      "orange",
      "green",
      "purple",
      "teal"
    ];

    const selectedTheme = availableThemes.includes(theme)
      ? theme
      : "light";

    document.documentElement.setAttribute(
      "data-theme",
      selectedTheme
    );

    document.body.setAttribute(
      "data-theme",
      selectedTheme
    );
  }, [theme]);

  // FETCH STUDENTS
  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }

      const data = await response.json();
      setStudents(Array.isArray(data) ? data : []);

    } catch (error) {
      console.error("Fetch error:", error);
      alert("Students load झाले नाहीत. Backend server check कर.");

    } finally {
      setLoading(false);
    }
  };

  // FETCH ATTENDANCE
  const fetchAttendance = async (date = attendanceDate) => {
    try {
      setAttendanceLoading(true);

      const response = await fetch(
        `${SERVER_URL}/attendance?date=${encodeURIComponent(date)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Attendance load failed");
      }

      setAttendanceRecords(Array.isArray(data) ? data : []);

    } catch (error) {
      console.error("Attendance fetch error:", error);
      alert(error.message || "Attendance load झाली नाही. Backend check कर.");

    } finally {
      setAttendanceLoading(false);
    }
  };

  // LOAD ATTENDANCE
  useEffect(() => {
    if (activePage === "Attendance") {
      fetchAttendance(attendanceDate);
    }
  }, [activePage, attendanceDate]);

  // MARK ATTENDANCE
  const markAttendance = (studentId, status) => {
    setAttendanceRecords((previous) =>
      previous.map((record) =>
        Number(record.student_id) === Number(studentId)
          ? { ...record, status }
          : record
      )
    );
  };

  // SAVE ATTENDANCE
  const saveAttendance = async () => {
    const markedRecords = attendanceRecords.filter(
      (record) =>
        record.status === "Present" ||
        record.status === "Absent"
    );

    if (markedRecords.length === 0) {
      alert("आधी विद्यार्थ्यांची Present किंवा Absent Attendance mark कर.");
      return;
    }

    try {
      setAttendanceSaving(true);

      const results = await Promise.all(
        markedRecords.map(async (record) => {
          const response = await fetch(`${SERVER_URL}/attendance`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              student_id: record.student_id,
              attendance_date: attendanceDate,
              status: record.status
            })
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(
              result.message ||
              `Student ${record.student_id} attendance save failed`
            );
          }

          return result;
        })
      );

      alert(
        `Attendance successfully saved for ${results.length} students!`
      );

      await fetchAttendance(attendanceDate);

    } catch (error) {
      console.error("Attendance save error:", error);
      alert(error.message || "Attendance save झाली नाही.");

    } finally {
      setAttendanceSaving(false);
    }
  };

  // EXPORT CSV
  const exportToCSV = () => {
    if (students.length === 0) {
      alert("Export करण्यासाठी कोणताही student record उपलब्ध नाही.");
      return;
    }

    const headers = [
      "ID", "Name", "Email", "Phone", "Gender",
      "Course", "Address", "Status", "Photo", "Created At"
    ];

    const rows = students.map((student) => [
      student.id,
      student.name,
      student.email,
      student.phone,
      student.gender,
      student.course,
      student.address,
      student.status,
      student.photo,
      student.created_at
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "students.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("Students CSV file successfully downloaded!");
  };

  // RESET FORM
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      gender: "",
      course: "",
      address: "",
      status: "Active"
    });

    setPhotoFile(null);
    setPhotoPreview("");
    setEditId(null);
    setShowForm(false);
  };

  // INPUT CHANGE
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // PHOTO CHANGE
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Photo size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  // ADD / UPDATE STUDENT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editId ? `${API_URL}/${editId}` : API_URL;
      const method = editId ? "PUT" : "POST";

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (photoFile) {
        data.append("photo", photoFile);
      }

      const response = await fetch(url, {
        method,
        body: data
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save student");
      }

      alert(
        editId
          ? "Student updated successfully!"
          : "Student added successfully!"
      );

      resetForm();
      await fetchStudents();

    } catch (error) {
      console.error("Save error:", error);
      alert(error.message || "Something went wrong");
    }
  };

  // EDIT STUDENT
  const handleEdit = (student) => {
    setEditId(student.id);

    setFormData({
      name: student.name || "",
      email: student.email || "",
      phone: student.phone || "",
      gender: student.gender || "",
      course: student.course || "",
      address: student.address || "",
      status: student.status || "Active"
    });

    setPhotoFile(null);

    setPhotoPreview(
      student.photo ? `${SERVER_URL}/${student.photo}` : ""
    );

    setSelectedStudent(null);
    setShowForm(true);
    setActivePage("Students");
  };

  // DELETE STUDENT
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete student");
      }

      setSelectedStudent(null);

      alert("Student deleted successfully!");

      await fetchStudents();

    } catch (error) {
      console.error("Delete error:", error);
      alert(error.message || "Student delete झाला नाही.");
    }
  };

  // SEARCH AND FILTER
  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (student.name || "").toLowerCase().includes(searchText) ||
      (student.email || "").toLowerCase().includes(searchText) ||
      (student.course || "").toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || student.status === statusFilter;

    const matchesCourse =
      courseFilter === "All" || student.course === courseFilter;

    return matchesSearch && matchesStatus && matchesCourse;
  });

  // SORT STUDENTS
  const sortedStudents = [...filteredStudents].sort((a, b) => {
    switch (sortOrder) {
      case "oldest":
        return new Date(a.created_at || 0) - new Date(b.created_at || 0);

      case "name-asc":
        return (a.name || "").localeCompare(b.name || "");

      case "name-desc":
        return (b.name || "").localeCompare(a.name || "");

      case "id-asc":
        return Number(a.id) - Number(b.id);

      case "id-desc":
        return Number(b.id) - Number(a.id);

      default:
        return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    }
  });

  // PAGINATION
  const totalPages = Math.max(
    1,
    Math.ceil(sortedStudents.length / STUDENTS_PER_PAGE)
  );

  const startIndex = (currentPage - 1) * STUDENTS_PER_PAGE;

  const paginatedStudents = sortedStudents.slice(
    startIndex,
    startIndex + STUDENTS_PER_PAGE
  );

  // COURSES
  const courses = [
    ...new Set(students.map((student) => student.course).filter(Boolean))
  ];

  const activeStudents = students.filter(
    (student) => student.status === "Active"
  ).length;

  const inactiveStudents = students.filter(
    (student) => student.status === "Inactive"
  ).length;

  // DASHBOARD STATS
  const stats = [
    {
      title: "Total Students",
      value: students.length,
      icon: <Users size={24} />,
      color: "blue"
    },
    {
      title: "Active Students",
      value: activeStudents,
      icon: <GraduationCap size={24} />,
      color: "green"
    },
    {
      title: "Inactive Students",
      value: inactiveStudents,
      icon: <BookOpen size={24} />,
      color: "orange"
    },
    {
      title: "Total Courses",
      value: courses.length,
      icon: <TrendingUp size={24} />,
      color: "purple"
    }
  ];

  // OPEN ADD FORM
  const openAddForm = () => {
    resetForm();
    setShowForm(true);
    setActivePage("Students");
  };

  // STUDENT DETAILS
  const openStudentDetails = (student) => {
    setSelectedStudent(student);
  };

  // CHANGE PAGE
  const changePage = (page) => {
    setCurrentPage(page);
  };

  // STUDENT TABLE
  const renderStudentTable = (data) => (
    <div className="table-container">
      <table className="student-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Student Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Course</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan="7" className="empty-message">
                No students found
              </td>
            </tr>
          ) : (
            data.map((student) => (
              <tr key={student.id}>
                <td>{student.id}</td>

                <td>
                  <div className="student-name-cell">
                    {student.photo ? (
                      <img
                        src={`${SERVER_URL}/${student.photo}`}
                        alt={student.name}
                        className="student-table-photo"
                      />
                    ) : (
                      <div className="student-table-avatar">
                        {(student.name || "S").charAt(0).toUpperCase()}
                      </div>
                    )}

                    <span>{student.name}</span>
                  </div>
                </td>

                <td>{student.email}</td>
                <td>{student.phone || "—"}</td>
                <td>{student.course || "—"}</td>

                <td>
                  <span
                    className={
                      student.status === "Active"
                        ? "status-active"
                        : "status-inactive"
                    }
                  >
                    {student.status || "—"}
                  </span>
                </td>

                <td>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      flexWrap: "nowrap"
                    }}
                  >
                    <button
                      type="button"
                      title="View Student"
                      onClick={() => openStudentDetails(student)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "36px",
                        height: "36px",
                        background: "#e8efff",
                        color: "#3156c8",
                        border: "1px solid #3156c8",
                        borderRadius: "6px",
                        cursor: "pointer",
                        flexShrink: 0
                      }}
                    >
                      <Eye size={18} />
                    </button>

                    <button
                      type="button"
                      title="Edit Student"
                      className="edit-btn"
                      onClick={() => handleEdit(student)}
                    >
                      <Edit size={16} />
                    </button>

                    <button
                      type="button"
                      title="Delete Student"
                      className="delete-btn"
                      onClick={() => handleDelete(student.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="app-container" data-theme={theme}>
      {/* SIDEBAR */}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <GraduationCap size={30} />
            <span>EduManage</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <div className="sidebar-menu">
          <p className="menu-label">MAIN MENU</p>

          {[
            { name: "Dashboard", icon: <LayoutDashboard size={20} /> },
            { name: "Students", icon: <Users size={20} /> },
            { name: "Teachers", icon: <GraduationCap size={20} /> },
            { name: "Courses", icon: <BookOpen size={20} /> },
            { name: "Attendance", icon: <CalendarCheck size={20} /> },
            { name: "Settings", icon: <SettingsIcon size={20} /> }
          ].map((item) => (
            <button
              key={item.name}
              className={`menu-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => {
                setActivePage(item.name);
                setMenuOpen(false);
                setShowForm(false);
                setSelectedStudent(null);
              }}
            >
              {item.icon}
              <span>{item.name}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="profile-avatar">AG</div>
          <div>
            <h4>Admin</h4>
            <p>Administrator</p>
          </div>
        </div>
      </aside>

      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}
      <main className="main-content">
        {/* TOPBAR */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div>
              <h2>{activePage}</h2>
              <p>Welcome to your student management system</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="top-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search students..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <button className="notification-btn" title="Notifications">
              <Bell size={20} />
            </button>
          </div>
        </header>

        <div className="page-content">
          {/* DASHBOARD PAGE */}
          {activePage === "Dashboard" && (
            <Dashboard
              stats={stats}
              students={students}
              loading={loading}
              renderStudentTable={renderStudentTable}
              onAddStudent={openAddForm}
              onViewAllStudents={() => setActivePage("Students")}
            />
          )}

          {/* STUDENTS PAGE */}
          {activePage === "Students" && (
            <Student
              students={students}
              loading={loading}
              showForm={showForm}
              editId={editId}
              formData={formData}
              photoPreview={photoPreview}
              search={search}
              setSearch={setSearch}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              courseFilter={courseFilter}
              setCourseFilter={setCourseFilter}
              sortOrder={sortOrder}
              setSortOrder={setSortOrder}
              courses={courses}
              sortedStudents={sortedStudents}
              paginatedStudents={paginatedStudents}
              startIndex={startIndex}
              totalPages={totalPages}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              handleInputChange={handleInputChange}
              handlePhotoChange={handlePhotoChange}
              handleSubmit={handleSubmit}
              resetForm={resetForm}
              openAddForm={openAddForm}
              exportToCSV={exportToCSV}
              renderStudentTable={renderStudentTable}
              changePage={changePage}
            />
          )}

          {/* ATTENDANCE PAGE */}
          {activePage === "Attendance" && (
            <Attendance
              attendanceRecords={attendanceRecords}
              attendanceLoading={attendanceLoading}
              attendanceSaving={attendanceSaving}
              attendanceDate={attendanceDate}
              setAttendanceDate={setAttendanceDate}
              saveAttendance={saveAttendance}
              markAttendance={markAttendance}
              SERVER_URL={SERVER_URL}
            />
          )}

          {/* TEACHERS PAGE */}
          {activePage === "Teachers" && <Teacher />}

          {/* COURSES PAGE */}
          {activePage === "Courses" && <Course />}

          {/* SETTINGS PAGE */}
          {activePage === "Settings" && (
            <Settings
              theme={theme}
              onThemeChange={setTheme}
            />
          )}

          {/* OTHER PAGES */}
          {activePage !== "Dashboard" &&
            activePage !== "Students" &&
            activePage !== "Attendance" &&
            activePage !== "Teachers" &&
            activePage !== "Courses" &&
            activePage !== "Settings" && (
              <div className="content-card coming-soon">
                <div className="coming-soon-icon">
                  <SettingsIcon size={36} />
                </div>

                <h2>{activePage}</h2>
                <p>This section is coming soon.</p>
              </div>
            )}
        </div>
      </main>

      {/* STUDENT DETAILS MODAL */}
      <StudentDetails
        selectedStudent={selectedStudent}
        SERVER_URL={SERVER_URL}
        onClose={() => setSelectedStudent(null)}
        handleEdit={handleEdit}
      />
    </div>
  );
}

export default App;