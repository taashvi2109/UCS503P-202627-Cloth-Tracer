import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Students.css";
import API_URL from "../api";

function Students() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/admin/students`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch students."
        );
      }

      setStudents(data.data || []);
    } catch (error) {
      console.error("STUDENTS ERROR:", error);
      setError("Unable to load students.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="students-page">

      {/* ================= HEADER ================= */}
      <div className="students-header">
        <div>
          <h1>👥 Students</h1>
          <p>Manage registered students</p>
        </div>

        <button
          type="button"
          className="back-btn"
          onClick={() => navigate("/admin-dashboard")}
        >
          ← Back
        </button>
      </div>


      {/* ================= STUDENTS CARD ================= */}
      <div className="students-card">

        <div className="students-card-header">
          <div>
            <h2>Registered Students</h2>
            <p>
              View all students registered in Cloth Tracer
            </p>
          </div>

          <span className="student-count">
            Total: <b>{students.length}</b>
          </span>
        </div>


        {/* ================= LOADING ================= */}
        {loading && (
          <div className="students-message">
            <p>Loading students...</p>
          </div>
        )}


        {/* ================= ERROR ================= */}
        {!loading && error && (
          <div className="students-message">
            <p className="students-error">
              {error}
            </p>

            <button
              type="button"
              className="retry-btn"
              onClick={fetchStudents}
            >
              Try Again
            </button>
          </div>
        )}


        {/* ================= NO STUDENTS ================= */}
        {!loading &&
          !error &&
          students.length === 0 && (
            <div className="students-message">
              <p>No students found.</p>
            </div>
          )}


        {/* ================= STUDENTS TABLE ================= */}
        {!loading &&
          !error &&
          students.length > 0 && (
            <div className="table-container">

              <table className="students-table">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Roll Number</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Hostel</th>
                    <th>Laundry No.</th>
                  </tr>
                </thead>


                <tbody>
                  {students.map((student) => (
                    <tr key={student.user_id}>

                      <td>
                        {student.user_id}
                      </td>

                      <td>
                        <b>
                          {student.name || "—"}
                        </b>
                      </td>

                      <td>
                        {student.roll_number || "—"}
                      </td>

                      <td>
                        {student.email || "—"}
                      </td>

                      <td>
                        {student.phone_number || "—"}
                      </td>

                      <td>
                        {student.hostel || "—"}
                      </td>

                      <td>
                        {student.laundry_number || "—"}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

      </div>
    </div>
  );
}

export default Students;