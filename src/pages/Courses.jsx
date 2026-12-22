
import React, { useEffect, useState } from "react";
import "./Courses.css";

const API_URL = "https://student-management-backend-b9yc.onrender.com";

function Course() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    course_name: "",
    course_code: "",
    duration: "",
    fees: ""
  });

  const fetchCourses = async () => {
    try {
      const response = await fetch(`${API_URL}/courses`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch courses");
      }

      setCourses(data);
    } catch (error) {
      console.error("Fetch courses error:", error);
      alert(error.message);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setFormData({
      course_name: "",
      course_code: "",
      duration: "",
      fees: ""
    });
    setEditId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editId
        ? `${API_URL}/courses/${editId}`
        : `${API_URL}/courses`;

      const response = await fetch(url, {
        method: editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...formData,
          fees: Number(formData.fees)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      alert(data.message || "Course saved successfully");
      resetForm();
      await fetchCourses();

    } catch (error) {
      console.error("Save course error:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (course) => {
    setFormData({
      course_name: course.course_name,
      course_code: course.course_code,
      duration: course.duration,
      fees: course.fees
    });

    setEditId(course.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/courses/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert(data.message || "Course deleted successfully");
      await fetchCourses();

    } catch (error) {
      console.error("Delete course error:", error);
      alert(error.message);
    }
  };

  const filteredCourses = courses.filter((course) =>
    `${course.course_name} ${course.course_code}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalFees = courses.reduce(
    (sum, course) => sum + Number(course.fees || 0),
    0
  );

  return (
    <div className="course-page">

      <div className="course-header">
        <div>
          <h1>Course Management</h1>
          <p>Manage courses, duration and course fees</p>
        </div>

        <button
          className="course-add-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Add New Course
        </button>
      </div>

      <div className="course-stats">
        <div className="course-stat-card">
          <span>Total Courses</span>
          <h2>{courses.length}</h2>
        </div>

        <div className="course-stat-card">
          <span>Total Course Fees</span>
          <h2>₹{totalFees.toLocaleString("en-IN")}</h2>
        </div>
      </div>

      {showForm && (
        <div className="course-form-card">
          <div className="course-form-header">
            <h2>{editId ? "Edit Course" : "Add New Course"}</h2>
            <button type="button" onClick={resetForm}>✕</button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="course-form-grid">

              <input
                name="course_name"
                placeholder="Course Name"
                value={formData.course_name}
                onChange={handleChange}
                required
              />

              <input
                name="course_code"
                placeholder="Course Code"
                value={formData.course_code}
                onChange={handleChange}
                required
              />

              <input
                name="duration"
                placeholder="Duration (e.g. 3 Years)"
                value={formData.duration}
                onChange={handleChange}
                required
              />

              <input
                name="fees"
                type="number"
                min="0"
                step="0.01"
                placeholder="Course Fees"
                value={formData.fees}
                onChange={handleChange}
                required
              />

            </div>

            <div className="course-form-actions">
              <button type="submit" disabled={loading}>
                {loading
                  ? "Saving..."
                  : editId
                    ? "Update Course"
                    : "Save Course"}
              </button>

              <button type="button" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="course-toolbar">
        <input
          type="text"
          placeholder="Search course name or code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="course-table-card">
        <h2>All Courses ({filteredCourses.length})</h2>

        <div className="course-table-wrapper">
          <table className="course-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Course Name</th>
                <th>Course Code</th>
                <th>Duration</th>
                <th>Fees</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCourses.length > 0 ? (
                filteredCourses.map((course) => (
                  <tr key={course.id}>
                    <td>#{course.id}</td>
                    <td>{course.course_name}</td>
                    <td>{course.course_code}</td>
                    <td>{course.duration}</td>
                    <td>
                      ₹{Number(course.fees).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <div className="course-actions">
                        <button onClick={() => handleEdit(course)}>
                          Edit
                        </button>

                        <button onClick={() => handleDelete(course.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="course-empty">
                    No courses found. Add your first course.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

    </div>
  );
}

export default Course;
