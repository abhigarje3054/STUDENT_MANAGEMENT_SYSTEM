
import React from "react";
import "./Student.css";
import AddStudent from "./Addstudent";

import {
  Plus,
  Download,
  X,
  Camera,
  Search,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

function Student({
  students,
  loading,
  showForm,
  editId,
  formData,
  photoPreview,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  courseFilter,
  setCourseFilter,
  sortOrder,
  setSortOrder,
  courses,
  sortedStudents,
  paginatedStudents,
  startIndex,
  totalPages,
  currentPage,
  setCurrentPage,
  handleInputChange,
  handlePhotoChange,
  handleSubmit,
  resetForm,
  openAddForm,
  exportToCSV,
  renderStudentTable,
  changePage
}) {
  const STUDENTS_PER_PAGE = 5;

  return (
    <>
      <div className="welcome-section">
        <div>
          <h2>Student Management</h2>
          <p>Manage all your student records here.</p>
        </div>

        <div className="student-page-actions">
          <button
            type="button"
            className="export-btn"
            onClick={exportToCSV}
            disabled={loading || students.length === 0}
          >
            <Download size={18} />
            Export CSV
          </button>

          <button
            className="primary-btn"
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                openAddForm();
              }
            }}
          >
            <Plus size={18} />
            {showForm ? "Close Form" : "Add Student"}
          </button>
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="content-card form-card">
          <div className="card-header">
            <div>
              <h3>{editId ? "Edit Student" : "Add New Student"}</h3>
              <p>Enter student information below</p>
            </div>

            <button
              className="close-form-btn"
              onClick={resetForm}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter email"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="form-group">
                <label>Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Course</label>
                <input
                  type="text"
                  name="course"
                  value={formData.course}
                  onChange={handleInputChange}
                  placeholder="Enter course"
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* PROFILE PHOTO */}
              <div className="form-group full-width">
                <label>Student Profile Photo</label>

                <div className="photo-upload-area">
                  <div className="photo-preview">
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Student preview"
                      />
                    ) : (
                      <Camera size={35} />
                    )}
                  </div>

                  <div className="photo-upload-controls">
                    <label
                      htmlFor="student-photo"
                      className="photo-upload-btn"
                    >
                      <Camera size={17} />
                      Choose Photo
                    </label>

                    <input
                      id="student-photo"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePhotoChange}
                      hidden
                    />

                    <p>JPG, PNG or WEBP. Maximum size 5 MB.</p>
                  </div>
                </div>
              </div>

              <div className="form-group full-width">
                <label>Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Enter address"
                  rows="3"
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button type="submit" className="primary-btn">
                {editId ? "Update Student" : "Save Student"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STUDENTS TABLE */}
      <div className="content-card">
        <div className="card-header">
          <div>
            <h3>All Students</h3>
            <p>{sortedStudents.length} students found</p>
          </div>
        </div>

        <div className="filter-section">
          <div className="filter-group">
            <label>Search</label>

            <div className="filter-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by name, email or course"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Course</label>
            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Courses</option>
              {courses.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Sort By</label>
            <select
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name-asc">Name A-Z</option>
              <option value="name-desc">Name Z-A</option>
              <option value="id-asc">ID Low to High</option>
              <option value="id-desc">ID High to Low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="loading-message">Loading students...</p>
        ) : (
          <>
            {renderStudentTable(paginatedStudents)}

            <div className="pagination">
              <p>
                Showing{" "}
                {sortedStudents.length === 0 ? 0 : startIndex + 1}
                {" "}to{" "}
                {Math.min(
                  startIndex + STUDENTS_PER_PAGE,
                  sortedStudents.length
                )}
                {" "}of {sortedStudents.length} students
              </p>

              <div className="pagination-buttons">
                <button
                  disabled={currentPage === 1}
                  onClick={() => changePage(currentPage - 1)}
                >
                  <ChevronLeft size={18} />
                </button>

                <span>
                  {currentPage} / {totalPages}
                </span>

                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => changePage(currentPage + 1)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default Student;
