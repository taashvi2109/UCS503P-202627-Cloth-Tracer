import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Hostels.css";
import API_URL from "../api";

function Hostels() {
  const navigate = useNavigate();

  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchHostels();
  }, []);

  const fetchHostels = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/admin/hostels`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch hostels."
        );
      }

      setHostels(data.data || []);
    } catch (error) {
      console.error("HOSTELS ERROR:", error);
      setError("Unable to load hostel data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hostels-page">

      {/* ================= HEADER ================= */}
      <div className="hostels-header">
        <div>
          <h1>🏢 Hostels</h1>
          <p>View hostel-wise student information</p>
        </div>

        <button
          type="button"
          className="back-btn"
          onClick={() => navigate("/admin-dashboard")}
        >
          ← Back
        </button>
      </div>


      {/* ================= SUMMARY ================= */}
      <div className="hostel-summary">

        <div className="summary-card">
          <span className="summary-icon">🏢</span>

          <div>
            <p>Total Hostels</p>
            <h2>{hostels.length}</h2>
          </div>
        </div>

        <div className="summary-card">
          <span className="summary-icon">👥</span>

          <div>
            <p>Total Students</p>
            <h2>
              {hostels.reduce(
                (total, hostel) =>
                  total + Number(hostel.total_students || 0),
                0
              )}
            </h2>
          </div>
        </div>

      </div>


      {/* ================= HOSTEL LIST ================= */}
      <div className="hostels-card">

        <div className="hostels-card-header">
          <div>
            <h2>Hostel Overview</h2>
            <p>
              Students grouped according to their hostel
            </p>
          </div>

          <button
            type="button"
            className="refresh-btn"
            onClick={fetchHostels}
          >
            ↻ Refresh
          </button>
        </div>


        {/* LOADING */}
        {loading && (
          <div className="hostel-message">
            Loading hostel data...
          </div>
        )}


        {/* ERROR */}
        {!loading && error && (
          <div className="hostel-message">
            <p className="hostel-error">{error}</p>

            <button
              type="button"
              className="retry-btn"
              onClick={fetchHostels}
            >
              Try Again
            </button>
          </div>
        )}


        {/* NO DATA */}
        {!loading &&
          !error &&
          hostels.length === 0 && (
            <div className="hostel-message">
              No hostel information available.
            </div>
          )}


        {/* HOSTELS */}
        {!loading &&
          !error &&
          hostels.length > 0 && (
            <div className="hostel-grid">

              {hostels.map((hostel, index) => (
                <div
                  className="hostel-card"
                  key={hostel.hostel}
                >

                  <div className="hostel-card-top">
                    <div className="hostel-icon">
                      🏢
                    </div>

                    <span className="hostel-number">
                      #{index + 1}
                    </span>
                  </div>

                  <h3>{hostel.hostel}</h3>

                  <div className="hostel-students">
                    <span>👥</span>

                    <div>
                      <b>{hostel.total_students}</b>
                      <p>
                        {Number(hostel.total_students) === 1
                          ? "Student"
                          : "Students"}
                      </p>
                    </div>
                  </div>

                </div>
              ))}

            </div>
          )}

      </div>

    </div>
  );
}

export default Hostels;