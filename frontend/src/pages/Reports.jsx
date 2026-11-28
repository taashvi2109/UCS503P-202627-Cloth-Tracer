import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Reports.css";
import API_URL from "../api";

function Reports() {
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/admin/reports`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch reports."
        );
      }

      setReport(data.data);
    } catch (error) {
      console.error("REPORTS ERROR:", error);
      setError("Unable to load reports.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reports-page">

      {/* ================= TOP BAR ================= */}

      <header className="reports-topbar">

        <div className="reports-title-area">
          <span className="reports-title-icon">
            ▥
          </span>

          <div>
            <h1>Reports & Analytics</h1>
            <p>
              Laundry operations overview and performance insights
            </p>
          </div>
        </div>

        <div className="reports-actions">

          <button
            className="refresh-report-btn"
            onClick={fetchReports}
          >
            ↻ Refresh
          </button>

          <button
            className="back-report-btn"
            onClick={() => navigate("/admin-dashboard")}
          >
            Back to Dashboard
          </button>

        </div>

      </header>


      {/* ================= LOADING ================= */}

      {loading && (
        <div className="report-state">
          <div className="loader-circle"></div>
          <p>Loading report data...</p>
        </div>
      )}


      {/* ================= ERROR ================= */}

      {!loading && error && (
        <div className="report-state error-state">

          <div className="error-icon">
            !
          </div>

          <h3>Unable to load reports</h3>

          <p>{error}</p>

          <button
            onClick={fetchReports}
            className="retry-report-btn"
          >
            Try Again
          </button>

        </div>
      )}


      {/* ================= CONTENT ================= */}

      {!loading && !error && report && (
        <main className="reports-content">

          {/* ================= KPI SECTION ================= */}

          <section className="kpi-section">

            <div className="section-label">
              <span>OVERVIEW</span>
              <div></div>
            </div>

            <div className="kpi-grid">

              <div className="kpi-card">

                <div className="kpi-card-top">
                  <span>Total Students</span>
                  <div className="kpi-icon blue">
                    👥
                  </div>
                </div>

                <strong>
                  {report.total_students}
                </strong>

                <small>
                  Registered students
                </small>

              </div>


              <div className="kpi-card">

                <div className="kpi-card-top">
                  <span>Laundry Records</span>
                  <div className="kpi-icon purple">
                    ▣
                  </div>
                </div>

                <strong>
                  {report.total_laundry_records}
                </strong>

                <small>
                  Digital submissions
                </small>

              </div>


              <div className="kpi-card">

                <div className="kpi-card-top">
                  <span>Clothes Submitted</span>
                  <div className="kpi-icon green">
                    ◈
                  </div>
                </div>

                <strong>
                  {report.total_clothes}
                </strong>

                <small>
                  Items recorded
                </small>

              </div>


              <div className="kpi-card">

                <div className="kpi-card-top">
                  <span>Total Complaints</span>
                  <div className="kpi-icon orange">
                    !
                  </div>
                </div>

                <strong>
                  {report.total_complaints}
                </strong>

                <small>
                  Complaints received
                </small>

              </div>

            </div>

          </section>


          {/* ================= OPERATIONS ================= */}

          <section className="analytics-section">

            <div className="section-heading">

              <div>
                <h2>Complaint Overview</h2>
                <p>
                  Current status of student complaints
                </p>
              </div>

              <button
                className="view-complaints-btn"
                onClick={() =>
                  navigate("/admin-complaints")
                }
              >
                Manage Complaints →
              </button>

            </div>


            <div className="complaint-overview">

              {/* OPEN */}

              <div className="complaint-stat">

                <div className="complaint-stat-header">
                  <span className="status-dot open-dot"></span>
                  <span>Open</span>

                  <strong>
                    {report.open_complaints}
                  </strong>
                </div>

                <div className="status-bar">
                  <div
                    className="status-bar-fill open-fill"
                    style={{
                      width:
                        report.total_complaints > 0
                          ? `${
                              (report.open_complaints /
                                report.total_complaints) *
                              100
                            }%`
                          : "0%",
                    }}
                  ></div>
                </div>

                <small>
                  Awaiting action
                </small>

              </div>


              {/* UNDER REVIEW */}

              <div className="complaint-stat">

                <div className="complaint-stat-header">
                  <span className="status-dot review-dot"></span>
                  <span>Under Review</span>

                  <strong>
                    {report.under_review}
                  </strong>
                </div>

                <div className="status-bar">
                  <div
                    className="status-bar-fill review-fill"
                    style={{
                      width:
                        report.total_complaints > 0
                          ? `${
                              (report.under_review /
                                report.total_complaints) *
                              100
                            }%`
                          : "0%",
                    }}
                  ></div>
                </div>

                <small>
                  Being investigated
                </small>

              </div>


              {/* RESOLVED */}

              <div className="complaint-stat">

                <div className="complaint-stat-header">
                  <span className="status-dot resolved-dot"></span>
                  <span>Resolved</span>

                  <strong>
                    {report.resolved_complaints}
                  </strong>
                </div>

                <div className="status-bar">
                  <div
                    className="status-bar-fill resolved-fill"
                    style={{
                      width:
                        report.total_complaints > 0
                          ? `${
                              (report.resolved_complaints /
                                report.total_complaints) *
                              100
                            }%`
                          : "0%",
                    }}
                  ></div>
                </div>

                <small>
                  Successfully closed
                </small>

              </div>

            </div>

          </section>


          {/* ================= ACTIVITY ================= */}

          <section className="analytics-section">

            <div className="section-heading">

              <div>
                <h2>Laundry Activity</h2>
                <p>
                  Overall volume recorded in the system
                </p>
              </div>

            </div>


            <div className="activity-grid">

              <div className="activity-item">
                <div className="activity-icon">
                  LR
                </div>

                <div>
                  <span>Laundry Records</span>
                  <strong>
                    {report.total_laundry_records}
                  </strong>
                </div>
              </div>


              <div className="activity-item">
                <div className="activity-icon">
                  CL
                </div>

                <div>
                  <span>Total Clothes</span>
                  <strong>
                    {report.total_clothes}
                  </strong>
                </div>
              </div>


              <div className="activity-item">
                <div className="activity-icon">
                  ST
                </div>

                <div>
                  <span>Registered Students</span>
                  <strong>
                    {report.total_students}
                  </strong>
                </div>
              </div>


              <div className="activity-item">
                <div className="activity-icon">
                  CP
                </div>

                <div>
                  <span>Complaints</span>
                  <strong>
                    {report.total_complaints}
                  </strong>
                </div>
              </div>

            </div>

          </section>


          {/* ================= HOSTEL TABLE ================= */}

          <section className="analytics-section">

            <div className="section-heading">

              <div>
                <h2>Hostel-wise Activity</h2>
                <p>
                  Student registration and laundry activity by hostel
                </p>
              </div>

            </div>


            {report.hostel_data &&
            report.hostel_data.length > 0 ? (

              <div className="professional-table-wrapper">

                <table className="professional-table">

                  <thead>

                    <tr>
                      <th>HOSTEL</th>
                      <th>STUDENTS</th>
                      <th>LAUNDRY RECORDS</th>
                      <th>ACTIVITY</th>
                    </tr>

                  </thead>


                  <tbody>

                    {report.hostel_data.map(
                      (hostel, index) => {

                        const activity =
                          Number(hostel.laundry_records) > 0
                            ? "Active"
                            : "No Activity";

                        return (
                          <tr key={hostel.hostel}>

                            <td>
                              <div className="hostel-name">
                                <span className="hostel-number">
                                  {String(index + 1).padStart(
                                    2,
                                    "0"
                                  )}
                                </span>

                                <strong>
                                  {hostel.hostel}
                                </strong>
                              </div>
                            </td>


                            <td>
                              {hostel.students}
                            </td>


                            <td>
                              {hostel.laundry_records}
                            </td>


                            <td>
                              <span
                                className={
                                  activity === "Active"
                                    ? "active-status"
                                    : "inactive-status"
                                }
                              >
                                {activity}
                              </span>
                            </td>

                          </tr>
                        );
                      }
                    )}

                  </tbody>

                </table>

              </div>

            ) : (

              <div className="no-hostel-data">
                No hostel activity available.
              </div>

            )}

          </section>


          {/* ================= FOOTER NOTE ================= */}

          <div className="report-footer-note">
            <span>Last updated</span>
            <strong>
              {new Date().toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </strong>
          </div>

        </main>
      )}

    </div>
  );
}

export default Reports;