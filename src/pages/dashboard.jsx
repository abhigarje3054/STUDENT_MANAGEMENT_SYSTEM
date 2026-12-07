
import React from "react";
import "./dashboard.css";

function Dashboard({
  stats,
  students,
  loading,
  renderStudentTable,
  onAddStudent,
  onViewAllStudents,
}) {
  return (
    <>
      <div className="welcome-section">
        <div>
          <h2>Dashboard Overview</h2>
          <p>
            Here is what's happening in your institute today.
          </p>
        </div>

        <button className="primary-btn" onClick={onAddStudent}>
          Add Student
        </button>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.title}>
            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>

            <div>
              <p>{stat.title}</p>
              <h2>{stat.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="content-card">
        <div className="card-header">
          <div>
            <h3>Recent Students</h3>
            <p>Latest student records from MySQL</p>
          </div>

          <button
            className="secondary-btn"
            onClick={onViewAllStudents}
          >
            View All
          </button>
        </div>

        {loading ? (
          <p className="loading-message">Loading students...</p>
        ) : (
          renderStudentTable(students.slice(-5).reverse())
        )}
      </div>
    </>
  );
}

export default Dashboard;
