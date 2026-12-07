
import React from "react";

import "./Attendence.css";

import {
  Users,
  CalendarCheck,
  XCircle,
  BookOpen
} from "lucide-react";

function Attendance({
  attendanceRecords,
  attendanceLoading,
  attendanceSaving,
  attendanceDate,
  setAttendanceDate,
  saveAttendance,
  markAttendance,
  SERVER_URL
}) {
  return (
    <>
      <div className="welcome-section">
        <div>
          <h2>Attendance Management</h2>
          <p>Mark and manage daily student attendance.</p>
        </div>

        <div className="student-page-actions">
          <button
            type="button"
            className="primary-btn"
            onClick={saveAttendance}
            disabled={
              attendanceSaving ||
              attendanceLoading ||
              attendanceRecords.length === 0
            }
          >
            {attendanceSaving ? "Saving..." : "Save Attendance"}
          </button>
        </div>
      </div>

      {/* ATTENDANCE STATISTICS */}
      <div className="stats-grid attendance-stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Users size={24} />
          </div>
          <div>
            <p>Total Students</p>
            <h2>{attendanceRecords.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <CalendarCheck size={24} />
          </div>
          <div>
            <p>Present</p>
            <h2>
              {
                attendanceRecords.filter(
                  (record) => record.status === "Present"
                ).length
              }
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <XCircle size={24} />
          </div>
          <div>
            <p>Absent</p>
            <h2>
              {
                attendanceRecords.filter(
                  (record) => record.status === "Absent"
                ).length
              }
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <BookOpen size={24} />
          </div>
          <div>
            <p>Not Marked</p>
            <h2>
              {
                attendanceRecords.filter(
                  (record) => !record.status
                ).length
              }
            </h2>
          </div>
        </div>
      </div>

      {/* ATTENDANCE TABLE */}
      <div className="content-card">
        <div className="card-header">
          <div>
            <h3>Daily Attendance</h3>
            <p>Select a date and mark each student's status.</p>
          </div>

          <div className="filter-group attendance-date-control">
            <label htmlFor="attendance-date">
              Attendance Date
            </label>

            <input
              id="attendance-date"
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
            />
          </div>
        </div>

        {attendanceLoading ? (
          <p className="loading-message">
            Loading attendance...
          </p>
        ) : attendanceRecords.length === 0 ? (
          <p className="empty-message">
            No students found. आधी Students page मध्ये students add कर.
          </p>
        ) : (
          <div className="table-container">
            <table className="student-table attendance-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Attendance Status</th>
                </tr>
              </thead>

              <tbody>
                {attendanceRecords.map((record) => (
                  <tr key={record.student_id}>
                    <td>{record.student_id}</td>

                    <td>
                      <div className="student-name-cell">
                        {record.photo ? (
                          <img
                            src={`${SERVER_URL}/${record.photo}`}
                            alt={record.name}
                            className="student-table-photo"
                          />
                        ) : (
                          <div className="student-table-avatar">
                            {(record.name || "S")
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}

                        <span>{record.name}</span>
                      </div>
                    </td>

                    <td>{record.course || "—"}</td>

                    <td>
                      <div className="attendance-actions">
                        <button
                          type="button"
                          className={`attendance-status-btn present-btn ${
                            record.status === "Present"
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            markAttendance(
                              record.student_id,
                              "Present"
                            )
                          }
                        >
                          Present
                        </button>

                        <button
                          type="button"
                          className={`attendance-status-btn absent-btn ${
                            record.status === "Absent"
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            markAttendance(
                              record.student_id,
                              "Absent"
                            )
                          }
                        >
                          Absent
                        </button>

                        {!record.status && (
                          <span className="attendance-not-marked">
                            Not Marked
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export default Attendance;
