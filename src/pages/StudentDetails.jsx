
import React from "react";
import { XCircle, Edit } from "lucide-react";
import "./StudentDetails.css";

function StudentDetails({
  selectedStudent,
  SERVER_URL,
  onClose,
  handleEdit
}) {
  if (!selectedStudent) return null;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
    >
      <div
        className="student-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>Student Details</h2>
            <p>Complete student information</p>
          </div>

          <button
            className="modal-close-btn"
            onClick={onClose}
            title="Close"
          >
            <XCircle size={24} />
          </button>
        </div>

        <div className="modal-profile">
          {selectedStudent.photo ? (
            <img
              src={`${SERVER_URL}/${selectedStudent.photo}`}
              alt={selectedStudent.name}
              className="modal-profile-photo"
            />
          ) : (
            <div className="modal-avatar">
              {(selectedStudent.name || "S")
                .charAt(0)
                .toUpperCase()}
            </div>
          )}

          <h3>{selectedStudent.name}</h3>

          <span
            className={
              selectedStudent.status === "Active"
                ? "status-active"
                : "status-inactive"
            }
          >
            {selectedStudent.status || "—"}
          </span>
        </div>

        <div className="details-grid">
          <div className="detail-item">
            <label>Student ID</label>
            <p>{selectedStudent.id}</p>
          </div>

          <div className="detail-item">
            <label>Full Name</label>
            <p>{selectedStudent.name || "—"}</p>
          </div>

          <div className="detail-item">
            <label>Email Address</label>
            <p>{selectedStudent.email || "—"}</p>
          </div>

          <div className="detail-item">
            <label>Phone Number</label>
            <p>{selectedStudent.phone || "—"}</p>
          </div>

          <div className="detail-item">
            <label>Gender</label>
            <p>{selectedStudent.gender || "—"}</p>
          </div>

          <div className="detail-item">
            <label>Course</label>
            <p>{selectedStudent.course || "—"}</p>
          </div>

          <div className="detail-item full-width">
            <label>Address</label>
            <p>{selectedStudent.address || "—"}</p>
          </div>

          <div className="detail-item full-width">
            <label>Created At</label>
            <p>
              {selectedStudent.created_at
                ? new Date(
                    selectedStudent.created_at
                  ).toLocaleString()
                : "—"}
            </p>
          </div>
        </div>

        <div className="modal-actions">
          <button
            className="secondary-btn"
            onClick={onClose}
          >
            Close
          </button>

          <button
            className="primary-btn"
            onClick={() => handleEdit(selectedStudent)}
          >
            <Edit size={16} />
            Edit Student
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentDetails;
