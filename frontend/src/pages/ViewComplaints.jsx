import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ViewComplaints.css";

function ViewComplaints() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // ======================================================
  // LOAD COMPLAINTS
  // ======================================================

  useEffect(() => {
    const loadComplaints = async () => {
      const studentId = localStorage.getItem("userId");

      if (!studentId) {
        alert("Student information not found. Please login again.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/complaints/${studentId}`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          alert(
            result.message ||
            "Unable to load complaints."
          );
          return;
        }

        setComplaints(result.data || []);

      } catch (error) {
        console.error(
          "LOAD COMPLAINTS ERROR:",
          error
        );

        alert(
          "Unable to connect to the server."
        );
      } finally {
        setLoading(false);
      }
    };

    loadComplaints();
  }, []);

  // ======================================================
  // FORMAT DATE
  // ======================================================

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Date not available";
    }

    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ======================================================
  // FORMAT STATUS
  // ======================================================

  const getStatusInfo = (status) => {
    const currentStatus =
      status || "Open";

    if (
      currentStatus === "Resolved" ||
      currentStatus === "Closed"
    ) {
      return {
        text: "Response received",
        type: "resolved",
        icon: "●",
      };
    }

    if (
      currentStatus === "In Progress"
    ) {
      return {
        text: "In Progress",
        type: "pending",
        icon: "◷",
      };
    }

    return {
      text: "Waiting for response",
      type: "pending",
      icon: "◷",
    };
  };

  return (
    <div className="view-complaints-page">

      {/* ==================================================
          HEADER
      ================================================== */}

      <header className="vc-header">

        <button
          className="vc-back-button"
          onClick={() =>
            navigate("/student-dashboard")
          }
        >
          ←
        </button>

        <div className="vc-heading">
          <h1>
            View Complaints
          </h1>

          <p>
            Your previous complaints
          </p>
        </div>

        <div className="vc-header-icons">

          <button
            className="vc-notification"
            onClick={() =>
              navigate("/Notifications")
            }
          >
            ♧
            <span>3</span>
          </button>

          <button className="vc-profile">
            ●
          </button>

        </div>

      </header>


      {/* ==================================================
          CONTENT
      ================================================== */}

      <main className="vc-content">

        <h2>
          Previous Complaints
        </h2>


        {/* ==================================================
            LOADING
        ================================================== */}

        {loading && (

          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              color: "#666",
            }}
          >
            Loading your complaints...
          </div>

        )}


        {/* ==================================================
            NO COMPLAINTS
        ================================================== */}

        {!loading &&
          complaints.length === 0 && (

            <div
              style={{
                textAlign: "center",
                padding: "50px 20px",
                background: "#fff",
                borderRadius: "14px",
                border: "1px solid #eee",
              }}
            >

              <div
                style={{
                  fontSize: "45px",
                  marginBottom: "12px",
                }}
              >
                📋
              </div>

              <h3>
                No Complaints Yet
              </h3>

              <p
                style={{
                  color: "#777",
                  marginTop: "8px",
                }}
              >
                You haven't raised any
                complaints yet.
              </p>

              <button
                onClick={() =>
                  navigate("/raise-complaint")
                }
                style={{
                  marginTop: "18px",
                  padding: "11px 20px",
                  border: "none",
                  borderRadius: "8px",
                  background: "#4c16c7",
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                Raise a Complaint
              </button>

            </div>

          )}


        {/* ==================================================
            COMPLAINT LIST
        ================================================== */}

        {!loading &&
          complaints.length > 0 && (

            <div className="vc-list">

              {complaints.map(
                (complaint) => {

                  const statusInfo =
                    getStatusInfo(
                      complaint.status
                    );

                  return (

                    <div
                      className="vc-card"
                      key={
                        complaint.complaint_id
                      }
                    >

                      {/* ICON */}

                      <div className="vc-card-icon">
                        ▤
                        <span>!</span>
                      </div>


                      {/* DETAILS */}

                      <div className="vc-card-info">

                        <h3>
                          {
                            complaint.issue_type
                          }
                        </h3>

                        <p>
                          ▣ &nbsp;
                          {
                            formatDate(
                              complaint.created_at
                            )
                          }

                          {complaint.slip_number && (
                            <>
                              {" • "}
                              Slip No:{" "}
                              {
                                complaint.slip_number
                              }
                            </>
                          )}
                        </p>

                        <div
                          className={`vc-status ${statusInfo.type}`}
                        >
                          {statusInfo.icon}
                          &nbsp;
                          {statusInfo.text}
                        </div>

                      </div>


                      {/* VIEW DETAILS */}

                      <button
                        className="vc-details-button"
                        onClick={() =>
                          navigate(
                            "/complaint-details",
                            {
                              state: {
                                ...complaint,
                                id:
                                  complaint.complaint_id,
                                title:
                                  complaint.issue_type,
                                date:
                                  formatDate(
                                    complaint.created_at
                                  ),
                                statusText:
                                  statusInfo.text,
                              },
                            }
                          )
                        }
                      >
                        View Details
                        <span>›</span>
                      </button>

                    </div>

                  );
                }
              )}

            </div>

          )}


        {/* ==================================================
            BOTTOM INFO
        ================================================== */}

        <div className="vc-info-box">

          <div className="vc-info-icon">
            ⓘ
          </div>

          <div>

            <p>
              Complaints are available
              for the last 6 months.
            </p>

            <p>
              For any further assistance,
              please contact the laundry
              manager.
            </p>

          </div>

        </div>

      </main>

    </div>
  );
}

export default ViewComplaints;