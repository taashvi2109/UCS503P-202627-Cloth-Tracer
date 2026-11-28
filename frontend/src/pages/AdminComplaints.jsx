import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AdminComplaints.css";
import API_URL from "../api";

function AdminComplaints() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [status, setStatus] = useState("Open");
  const [adminResponse, setAdminResponse] = useState("");
  const [updating, setUpdating] = useState(false);

  // ================= FETCH COMPLAINTS =================

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/admin/complaints`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch complaints."
        );
      }

      setComplaints(data.data || []);
    } catch (error) {
      console.error("ADMIN COMPLAINTS ERROR:", error);
      setError("Unable to load complaints.");
    } finally {
      setLoading(false);
    }
  };

  // ================= OPEN COMPLAINT =================

  const openComplaint = (complaint) => {
    setSelectedComplaint(complaint);
    setStatus(complaint.status || "Open");
    setAdminResponse(complaint.admin_response || "");
  };

  // ================= CLOSE COMPLAINT =================

  const closeComplaint = () => {
    setSelectedComplaint(null);
    setStatus("Open");
    setAdminResponse("");
  };

  // ================= UPDATE COMPLAINT =================

  const updateComplaint = async () => {
    if (!selectedComplaint) {
      return;
    }

    try {
      setUpdating(true);

      const response = await fetch(
        `${API_URL}/api/admin/complaints/${selectedComplaint.complaint_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: status,
            admin_response: adminResponse.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(
          data.message || "Failed to update complaint."
        );
        return;
      }

      alert("Complaint updated successfully!");

      closeComplaint();
      fetchComplaints();

    } catch (error) {
      console.error("UPDATE COMPLAINT ERROR:", error);
      alert("Unable to connect to the server.");
    } finally {
      setUpdating(false);
    }
  };

  // ================= STATUS CLASS =================

  const getStatusClass = (complaintStatus) => {
    if (complaintStatus === "Resolved") {
      return "status-resolved";
    }

    if (complaintStatus === "Under Review") {
      return "status-review";
    }

    return "status-open";
  };

  // ================= DATE FORMAT =================

  const formatDate = (date) => {
    if (!date) {
      return "—";
    }

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // ================= RENDER =================

  return (
    <div className="admin-complaints-page">

      {/* ================= HEADER ================= */}

      <div className="admin-complaints-header">

        <div>
          <h1>💬 Complaints</h1>

          <p>
            Review and resolve student laundry complaints
          </p>
        </div>

        <button
          type="button"
          className="back-btn"
          onClick={() =>
            navigate("/admin-dashboard")
          }
        >
          ← Back
        </button>

      </div>


      {/* ================= SUMMARY ================= */}

      <div className="complaint-summary">

        <div className="summary-box">
          <span>📋</span>

          <div>
            <p>Total Complaints</p>
            <h2>{complaints.length}</h2>
          </div>
        </div>


        <div className="summary-box">
          <span>🔴</span>

          <div>
            <p>Open</p>

            <h2>
              {
                complaints.filter(
                  (complaint) =>
                    complaint.status === "Open"
                ).length
              }
            </h2>
          </div>
        </div>


        <div className="summary-box">
          <span>🟡</span>

          <div>
            <p>Under Review</p>

            <h2>
              {
                complaints.filter(
                  (complaint) =>
                    complaint.status === "Under Review"
                ).length
              }
            </h2>
          </div>
        </div>


        <div className="summary-box">
          <span>🟢</span>

          <div>
            <p>Resolved</p>

            <h2>
              {
                complaints.filter(
                  (complaint) =>
                    complaint.status === "Resolved"
                ).length
              }
            </h2>
          </div>
        </div>

      </div>


      {/* ================= MAIN CARD ================= */}

      <div className="complaints-card">

        <div className="complaints-card-header">

          <div>
            <h2>Student Complaints</h2>

            <p>
              Click on a complaint to view complete details
            </p>
          </div>

          <button
            type="button"
            className="refresh-btn"
            onClick={fetchComplaints}
          >
            ↻ Refresh
          </button>

        </div>


        {/* ================= LOADING ================= */}

        {loading && (
          <div className="complaint-message">
            Loading complaints...
          </div>
        )}


        {/* ================= ERROR ================= */}

        {!loading && error && (
          <div className="complaint-message">

            <p className="error-text">
              {error}
            </p>

            <button
              type="button"
              className="retry-btn"
              onClick={fetchComplaints}
            >
              Try Again
            </button>

          </div>
        )}


        {/* ================= EMPTY ================= */}

        {!loading &&
          !error &&
          complaints.length === 0 && (
            <div className="complaint-message">
              No complaints found.
            </div>
          )}


        {/* ================= COMPLAINT LIST ================= */}

        {!loading &&
          !error &&
          complaints.length > 0 && (

            <div className="complaint-list">

              {complaints.map((complaint) => (

                <div
                  className="complaint-row"
                  key={complaint.complaint_id}
                  onClick={() =>
                    openComplaint(complaint)
                  }
                >

                  {/* ID */}

                  <div className="complaint-id">
                    <span>
                      #{complaint.complaint_id}
                    </span>
                  </div>


                  {/* STUDENT */}

                  <div className="complaint-student">

                    <b>
                      {complaint.name ||
                        "Unknown Student"}
                    </b>

                    <span>
                      {complaint.email || "—"}
                    </span>

                    <small>
                      Hostel:{" "}
                      {complaint.hostel || "—"}
                    </small>

                  </div>


                  {/* ISSUE */}

                  <div className="complaint-type">

                    <b>
                      {complaint.issue_type}
                    </b>

                    <span>
                      Slip:{" "}
                      {complaint.slip_number || "—"}
                    </span>

                  </div>


                  {/* DATE */}

                  <div className="complaint-date">
                    {formatDate(
                      complaint.created_at
                    )}
                  </div>


                  {/* STATUS */}

                  <div>

                    <span
                      className={`status-badge ${getStatusClass(
                        complaint.status
                      )}`}
                    >
                      {complaint.status}
                    </span>

                  </div>


                  {/* ARROW */}

                  <div className="view-arrow">
                    →
                  </div>

                </div>

              ))}

            </div>

          )}

      </div>


      {/* ==================================================
          COMPLAINT DETAILS MODAL
      ================================================== */}

      {selectedComplaint && (

        <div
          className="complaint-modal-overlay"
          onClick={closeComplaint}
        >

          <div
            className="complaint-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* ================= MODAL HEADER ================= */}

            <div className="modal-header">

              <div>

                <h2>
                  Complaint #
                  {selectedComplaint.complaint_id}
                </h2>

                <p>
                  Submitted{" "}
                  {formatDate(
                    selectedComplaint.created_at
                  )}
                </p>

              </div>

              <button
                type="button"
                className="close-btn"
                onClick={closeComplaint}
              >
                ✕
              </button>

            </div>


            {/* ================= STUDENT INFORMATION ================= */}

            <div className="detail-section">

              <h3>👤 Student Information</h3>

              <div className="detail-grid">

                <div>
                  <label>Name</label>

                  <p>
                    {selectedComplaint.name || "—"}
                  </p>
                </div>


                <div>
                  <label>Phone</label>

                  <p>
                    {selectedComplaint.phone_number ||
                      "—"}
                  </p>
                </div>


                <div>
                  <label>Email</label>

                  <p>
                    {selectedComplaint.email || "—"}
                  </p>
                </div>


                <div>
                  <label>Hostel</label>

                  <p>
                    {selectedComplaint.hostel || "—"}
                  </p>
                </div>

              </div>

            </div>


            {/* ================= LAUNDRY INFORMATION ================= */}

            <div className="detail-section">

              <h3>🧺 Laundry Information</h3>

              <div className="detail-grid">

                <div>
                  <label>Record ID</label>

                  <p>
                    #{selectedComplaint.record_id}
                  </p>
                </div>


                <div>
                  <label>Slip Number</label>

                  <p>
                    {selectedComplaint.slip_number ||
                      "—"}
                  </p>
                </div>


                <div>
                  <label>Clothing Item</label>

                  <p>
                    {selectedComplaint.selected_item_type ||
                      "Not selected"}
                  </p>
                </div>


                <div>
                  <label>Item ID</label>

                  <p>
                    {selectedComplaint.selected_item_id ||
                      "—"}
                  </p>
                </div>

              </div>

            </div>


            {/* ================= COMPLAINT ================= */}

            <div className="detail-section">

              <h3>📝 Complaint Details</h3>

              <div className="complaint-detail-box">

                <p>
                  <b>Issue:</b>{" "}
                  {selectedComplaint.issue_type}
                </p>

                <p>
                  {selectedComplaint.description}
                </p>

              </div>

            </div>


            {/* ================= PHOTO ================= */}

            <div className="detail-section">

              <h3>📷 Complaint / Cloth Photo</h3>

              {(
                selectedComplaint.selected_item_photo ||
                selectedComplaint.complaint_image_url
              ) ? (

                <img
                  src={
                    selectedComplaint.selected_item_photo ||
                    selectedComplaint.complaint_image_url
                  }
                  alt="Complaint proof"
                  className="complaint-photo"
                />

              ) : (

                <div className="no-photo">
                  No photo attached to this complaint.
                </div>

              )}

            </div>


            {/* ================= ADMIN ACTION ================= */}

            <div className="detail-section">

              <h3>🛠 Admin Action</h3>


              <label className="field-label">
                Complaint Status
              </label>

              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value)
                }
                className="status-select"
              >

                <option value="Open">
                  Open
                </option>

                <option value="Under Review">
                  Under Review
                </option>

                <option value="Resolved">
                  Resolved
                </option>

              </select>


              <label className="field-label">
                Admin Response
              </label>

              <textarea
                value={adminResponse}
                onChange={(event) =>
                  setAdminResponse(
                    event.target.value
                  )
                }
                placeholder="Enter response for the student..."
                rows="4"
              />


              <button
                type="button"
                className="update-btn"
                onClick={updateComplaint}
                disabled={updating}
              >
                {updating
                  ? "Updating..."
                  : "✓ Update Complaint"}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default AdminComplaints;