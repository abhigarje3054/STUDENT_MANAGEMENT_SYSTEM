
import "./Teacher.css";
import React, { useState, useEffect } from "react";

import {
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  GraduationCap,
  Mail,
  Phone,
  BookOpen,
  Users
} from "lucide-react";

// Production Backend API
const API_URL = "https://student-management-backend-b9yc.onrender.com";

function Teacher() {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: ""
  });

  // GET TEACHERS
  const fetchTeachers = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/teachers`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch teachers");
      }

      setTeachers(data);

    } catch (error) {
      console.error("Fetch teachers error:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // FORM CHANGE
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ADD / UPDATE TEACHER
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editId
        ? `${API_URL}/teachers/${editId}`
        : `${API_URL}/teachers`;

      const method = editId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save teacher");
      }

      alert(data.message || "Teacher saved successfully");

      setForm({
        name: "",
        email: "",
        phone: "",
        subject: ""
      });

      setEditId(null);
      setShowForm(false);

      fetchTeachers();

    } catch (error) {
      console.error("Save teacher error:", error);
      alert(error.message);
    }
  };

  // EDIT TEACHER
  const handleEdit = (teacher) => {
    setForm({
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      subject: teacher.subject
    });

    setEditId(teacher.id);
    setShowForm(true);
  };

  // DELETE TEACHER
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this teacher?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/teachers/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete teacher");
      }

      alert(data.message || "Teacher deleted successfully");
      fetchTeachers();

    } catch (error) {
      console.error("Delete teacher error:", error);
      alert(error.message);
    }
  };

  // SEARCH
  const filteredTeachers = teachers.filter((teacher) =>
    `${teacher.name} ${teacher.email} ${teacher.subject}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="teacher-page">

      {/* PAGE HEADER */}
      <div className="teacher-header">
        <div>
          <h1>Teacher Management</h1>
          <p>Manage and organize all your teachers</p>
        </div>

        <button
          className="teacher-add-btn"
          onClick={() => {
            setForm({
              name: "",
              email: "",
              phone: "",
              subject: ""
            });
            setEditId(null);
            setShowForm(true);
          }}
        >
          <Plus size={19} />
          Add Teacher
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="teacher-stats">

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon blue">
            <Users size={23} />
          </div>
          <div>
            <p>Total Teachers</p>
            <h2>{teachers.length}</h2>
          </div>
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon green">
            <GraduationCap size={23} />
          </div>
          <div>
            <p>Active Teachers</p>
            <h2>{teachers.length}</h2>
          </div>
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon purple">
            <BookOpen size={23} />
          </div>
          <div>
            <p>Total Subjects</p>
            <h2>
              {new Set(
                teachers.map(t => t.subject).filter(Boolean)
              ).size}
            </h2>
          </div>
        </div>

      </div>

      {/* SEARCH */}
      <div className="teacher-toolbar">
        <div className="teacher-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search teacher by name, email or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="teacher-form-card">

          <div className="teacher-form-header">
            <h2>{editId ? "Edit Teacher" : "Add New Teacher"}</h2>

            <button
              className="teacher-close-btn"
              onClick={() => {
                setShowForm(false);
                setEditId(null);
              }}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="teacher-form-grid">

              <div className="teacher-input-group">
                <label>Teacher Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter teacher name"
                  required
                />
              </div>

              <div className="teacher-input-group">
                <label>Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  required
                />
              </div>

              <div className="teacher-input-group">
                <label>Phone Number</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div className="teacher-input-group">
                <label>Subject</label>
                <input
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Enter subject"
                  required
                />
              </div>

            </div>

            <div className="teacher-form-actions">

              <button
                type="button"
                className="teacher-cancel-btn"
                onClick={() => {
                  setShowForm(false);
                  setEditId(null);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="teacher-save-btn"
              >
                {editId ? "Update Teacher" : "Save Teacher"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* TEACHER TABLE */}
      <div className="teacher-table-card">

        <div className="teacher-table-heading">
          <div>
            <h2>All Teachers</h2>
            <p>Complete list of registered teachers</p>
          </div>

          <span>{filteredTeachers.length} Teachers</span>
        </div>

        <div className="teacher-table-wrapper">

          <table className="teacher-table">

            <thead>
              <tr>
                <th>TEACHER</th>
                <th>EMAIL</th>
                <th>PHONE</th>
                <th>SUBJECT</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="5">
                    <div className="teacher-empty">
                      Loading teachers...
                    </div>
                  </td>
                </tr>
              ) : filteredTeachers.length > 0 ? (

                filteredTeachers.map((teacher) => (

                  <tr key={teacher.id}>

                    <td>
                      <div className="teacher-name-cell">
                        <div className="teacher-avatar">
                          {teacher.name.charAt(0).toUpperCase()}
                        </div>

                        <strong>{teacher.name}</strong>
                      </div>
                    </td>

                    <td>
                      <div className="teacher-info-cell">
                        <Mail size={16} />
                        {teacher.email}
                      </div>
                    </td>

                    <td>
                      <div className="teacher-info-cell">
                        <Phone size={16} />
                        {teacher.phone}
                      </div>
                    </td>

                    <td>
                      <span className="teacher-subject">
                        {teacher.subject}
                      </span>
                    </td>

                    <td>
                      <div className="teacher-actions">

                        <button
                          className="teacher-edit-btn"
                          title="Edit"
                          onClick={() => handleEdit(teacher)}
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          className="teacher-delete-btn"
                          title="Delete"
                          onClick={() => handleDelete(teacher.id)}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="5">
                    <div className="teacher-empty">
                      <GraduationCap size={42} />
                      <h3>No Teachers Found</h3>
                      <p>Add a new teacher to get started.</p>
                    </div>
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

export default Teacher;
