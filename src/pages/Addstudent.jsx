
import React from "react";
import { Save, X, Upload, UserPlus } from "lucide-react";
import "./Addstudent.css";

function AddStudent({
  showForm,
  editId,
  formData,
  photoPreview,
  handleInputChange,
  handlePhotoChange,
  handleSubmit,
  resetForm
}) {
  if (!showForm) return null;

  return (
    <div className="add-student-card">
      <div className="add-student-header">
        <div className="add-student-title">
          <div className="add-student-icon">
            <UserPlus size={22} />
          </div>

          <div>
            <h3>{editId ? "Update Student" : "Add New Student"}</h3>
            <p>
              {editId
                ? "Update the student's information"
                : "Enter the details to register a new student"}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="add-student-close"
          onClick={resetForm}
          title="Close form"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="add-student-photo-section">
          <div className="add-student-photo-preview">
            {photoPreview ? (
              <img src={photoPreview} alt="Student preview" />
            ) : (
              <UserPlus size={30} />
            )}
          </div>

          <div className="add-student-photo-controls">
            <label htmlFor="student-photo" className="add-student-upload-btn">
              <Upload size={16} />
              Upload Photo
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

        <div className="add-student-form-grid">
          <div className="add-student-form-group">
            <label htmlFor="student-name">Full Name *</label>
            <input
              id="student-name"
              type="text"
              name="name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="add-student-form-group">
            <label htmlFor="student-email">Email Address *</label>
            <input
              id="student-email"
              type="email"
              name="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="add-student-form-group">
            <label htmlFor="student-phone">Phone Number</label>
            <input
              id="student-phone"
              type="tel"
              name="phone"
              placeholder="Enter phone number"
              value={formData.phone}
              onChange={handleInputChange}
            />
          </div>

          <div className="add-student-form-group">
            <label htmlFor="student-gender">Gender</label>
            <select
              id="student-gender"
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="add-student-form-group">
            <label htmlFor="student-course">Course *</label>
            <input
              id="student-course"
              type="text"
              name="course"
              placeholder="Enter course name"
              value={formData.course}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="add-student-form-group">
            <label htmlFor="student-status">Status</label>
            <select
              id="student-status"
              name="status"
              value={formData.status}
              onChange={handleInputChange}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="add-student-form-group add-student-full-width">
            <label htmlFor="student-address">Address</label>
            <textarea
              id="student-address"
              name="address"
              rows="3"
              placeholder="Enter complete address"
              value={formData.address}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div className="add-student-form-actions">
          <button
            type="button"
            className="add-student-cancel-btn"
            onClick={resetForm}
          >
            Cancel
          </button>

          <button type="submit" className="add-student-submit-btn">
            <Save size={17} />
            {editId ? "Update Student" : "Save Student"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddStudent;
