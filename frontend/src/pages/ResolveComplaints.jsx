import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ResolveComplaints.css";

const API_URL = "http://https://ucs503p-202627-cloth-tracer-production.up.railway.app ";

function ResolveComplaints() {
  const navigate = useNavigate();

  const [allComplaints, setAllComplaints] = useState([]);
  const [complaints, setComplaints] = useState([]);

  const [studentName, setStudentName] = useState("");
  const [hostel, setHostel] = useState("All Hostels");
  const [submittedOn, setSubmittedOn] = useState("");
  const [laundryNo, setLaundryNo] = useState("");

  const [selectedComplaint, setSelectedComplaint] =
    useState(null);

  const [response, setResponse] = useState("");
  const [updatedStatus, setUpdatedStatus] =
    useState("Open");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH COMPLAINTS
  // ==========================================

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch(
        `${API_URL}/api/admin/complaints`
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to fetch complaints."
        );
      }

      const formatted = (result.data || []).map(
        (complaint) => ({
          id: complaint.complaint_id,

          complaintId:
            `C-${complaint.complaint_id}`,

          studentId: complaint.student_id,

          recordId: complaint.record_id,

          studentName:
            complaint.name || "Unknown Student",

          hostel:
            complaint.hostel || "Not Assigned",

          laundryNo:
            complaint.slip_number || "N/A",

          submittedOn:
            formatDate(complaint.created_at),

          status: complaint.status,

          issueType:
            complaint.issue_type,

          description:
            complaint.description,

          contact:
            complaint.phone_number || "N/A",

          email:
            complaint.email || "N/A",

          selectedItemId:
            complaint.selected_item_id,

          selectedItemType:
            complaint.selected_item_type,

          selectedItemPhoto:
            complaint.selected_item_photo,

          complaintImage:
            complaint.complaint_image_url,

          adminResponse:
            complaint.admin_response,

          resolvedAt:
            complaint.resolved_at,

          rawDate:
            complaint.created_at,
        })
      );

      setAllComplaints(formatted);
      setComplaints(formatted);
    } catch (err) {
      console.error(
        "FETCH COMPLAINTS ERROR:",
        err
      );

      setError(
        err.message ||
          "Failed to load complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // DATE FORMAT
  // ==========================================

  const formatDate = (dateValue) => {
    if (!dateValue) return "-";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (dateValue) => {
    if (!dateValue) return "-";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==========================================
  // DYNAMIC HOSTELS
  // ==========================================

  const hostels = [
    ...new Set(
      allComplaints
        .map((complaint) => complaint.hostel)
        .filter(
          (item) =>
            item &&
            item !== "Not Assigned"
        )
    ),
  ].sort();

  // ==========================================
  // SEARCH
  // ==========================================

  const handleSearch = () => {
    const name =
      studentName.trim().toLowerCase();

    const date =
      submittedOn.trim().toLowerCase();

    const laundry =
      laundryNo.trim().toLowerCase();

    const result = allComplaints.filter(
      (complaint) => {
        const nameMatch =
          name === "" ||
          complaint.studentName
            .toLowerCase()
            .includes(name);

        const hostelMatch =
          hostel === "All Hostels" ||
          complaint.hostel === hostel;

        const dateMatch =
          date === "" ||
          complaint.submittedOn
            .toLowerCase()
            .includes(date);

        const laundryMatch =
          laundry === "" ||
          complaint.laundryNo
            .toLowerCase()
            .includes(laundry);

        return (
          nameMatch &&
          hostelMatch &&
          dateMatch &&
          laundryMatch
        );
      }
    );

    setComplaints(result);
  };

  // ==========================================
  // CLEAR
  // ==========================================

  const handleClear = () => {
    setStudentName("");
    setHostel("All Hostels");
    setSubmittedOn("");
    setLaundryNo("");

    setComplaints(allComplaints);
  };

  // ==========================================
  // OPEN COMPLAINT
  // ==========================================

  const openComplaint = (complaint) => {
    setSelectedComplaint(complaint);

    setResponse(
      complaint.adminResponse || ""
    );

    setUpdatedStatus(
      complaint.status || "Open"
    );
  };

  // ==========================================
  // UPDATE COMPLAINT
  // ==========================================

  const handleSendResponse = async () => {
    if (!selectedComplaint) return;

    if (
      updatedStatus === "Resolved" &&
      !response.trim()
    ) {
      alert(
        "Please enter a response before resolving the complaint."
      );
      return;
    }

    try {
      setSaving(true);

      const res = await fetch(
        `${API_URL}/api/admin/complaints/${selectedComplaint.id}`,
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            status: updatedStatus,
            admin_response:
              response.trim(),
          }),
        }
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to update complaint."
        );
      }

      // Update local list
      const updatedComplaint = {
        ...selectedComplaint,
        status: updatedStatus,
        adminResponse:
          response.trim() || null,
      };

      setAllComplaints((previous) =>
        previous.map((complaint) =>
          complaint.id ===
          selectedComplaint.id
            ? updatedComplaint
            : complaint
        )
      );

      setComplaints((previous) =>
        previous.map((complaint) =>
          complaint.id ===
          selectedComplaint.id
            ? updatedComplaint
            : complaint
        )
      );

      setSelectedComplaint(
        updatedComplaint
      );

      alert(
        "Complaint updated successfully!"
      );
    } catch (err) {
      console.error(
        "UPDATE COMPLAINT ERROR:",
        err
      );

      alert(
        err.message ||
          "Failed to update complaint."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // VIEW RECEIPT
  // ==========================================

  const handleViewReceipt = async () => {
    if (!selectedComplaint) return;

    try {
      const res = await fetch(
        `${API_URL}/api/laundry/record/${selectedComplaint.recordId}/${selectedComplaint.studentId}`
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to load receipt."
        );
      }

      const record = result.data;

      const receipt = {
        recordId: record.record_id,

        slipNumber:
          record.slip_number,

        totalItems:
          record.number_of_items,

        items: (record.items || []).map(
          (item) => ({
            name: item.item_type,
            quantity: item.quantity,
          })
        ),

        imageUrls:
          record.image_urls || [],

        submissionDate:
          record.submission_date,
      };

      navigate("/digital-receipt", {
        state: {
          receipt,
          fromAdmin: true,
        },
      });
    } catch (err) {
      console.error(
        "VIEW RECEIPT ERROR:",
        err
      );

      alert(
        err.message ||
          "Unable to open receipt."
      );
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("adminId");
    localStorage.removeItem("adminEmail");

    navigate("/admin-login");
  };

  // ==========================================
  // STATUS CLASS
  // ==========================================

  const getStatusClass = (status) => {
    if (status === "Under Review") {
      return "under-review";
    }

    if (status === "Resolved") {
      return "resolved";
    }

    return "open";
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="complaints-page">

      {/* SIDEBAR */}
      <aside className="complaints-sidebar">

        <div className="complaints-logo">
          <div className="logo-symbol">
            👕
          </div>

          <h2>Mangla Laundry</h2>

          <p>Admin Portal</p>
        </div>

        <nav className="complaints-nav">

          <button
            onClick={() =>
              navigate("/admin-dashboard")
            }
          >
            🏠 Dashboard
          </button>

          <button
            onClick={() =>
              navigate("/laundry-management")
            }
          >
            🧺 Laundry Management
          </button>

          <button
            onClick={() =>
              navigate("/students")
            }
          >
            👥 Students
          </button>

          <button
            onClick={() =>
              navigate("/hostels")
            }
          >
            🏢 Hostels
          </button>

          <button
            onClick={() =>
              navigate("/unidentified-clothes")
            }
          >
            🔍 Unidentified Clothes
          </button>

          <button
            onClick={() =>
              navigate("/send-notification")
            }
          >
            🔔 Notifications
          </button>

          <button
            className="active"
            onClick={() =>
              navigate("/admin-complaints")
            }
          >
            💬 Complaints
          </button>

          <button
            onClick={() =>
              navigate("/admin-view-history")
            }
          >
            📊 View History
          </button>

          <button
            onClick={() =>
              navigate("/reports")
            }
          >
            📈 Reports
          </button>

          <button
            onClick={() =>
              navigate("/settings")
            }
          >
            ⚙️ Settings
          </button>

        </nav>

        <button
          className="complaints-logout"
          onClick={handleLogout}
        >
          ⇥ Logout
        </button>

        <div className="complaints-sidebar-bottom">
          Clean
          <br />
          Clothes
          <br />
          Brighter
          <br />
          Tomorrows ♡
        </div>

      </aside>

      {/* MAIN */}
      <main className="complaints-main">

        {/* HEADER */}
        <header className="complaints-header">

          <div>
            <h1>
              Resolve Complaints
            </h1>

            <p>
              View student complaints and
              respond to resolve them
            </p>
          </div>

          <div className="complaints-admin-profile">
            <span>🔔</span>
            <span>👤</span>
            <strong>Admin⌄</strong>
          </div>

        </header>

        <div className="complaints-breadcrumb">
          🏠 Dashboard
          <span>›</span>
          Resolve Complaints
        </div>

        {/* FILTERS */}
        <section className="complaints-filter-card">

          <h2>🔽 Filters</h2>

          <div className="complaints-filter-grid">

            <div className="complaint-filter-field">
              <label>Student Name</label>

              <input
                type="text"
                placeholder="Search by student name"
                value={studentName}
                onChange={(event) =>
                  setStudentName(
                    event.target.value
                  )
                }
              />
            </div>

            <div className="complaint-filter-field">
              <label>Hostel</label>

              <select
                value={hostel}
                onChange={(event) =>
                  setHostel(
                    event.target.value
                  )
                }
              >
                <option value="All Hostels">
                  All Hostels
                </option>

                {hostels.map((item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="complaint-filter-field">
              <label>Submitted On</label>

              <input
                type="text"
                placeholder="e.g. 08 Sep 2026"
                value={submittedOn}
                onChange={(event) =>
                  setSubmittedOn(
                    event.target.value
                  )
                }
              />
            </div>

            <div className="complaint-filter-field">
              <label>Laundry No.</label>

              <input
                type="text"
                placeholder="Enter laundry number"
                value={laundryNo}
                onChange={(event) =>
                  setLaundryNo(
                    event.target.value
                  )
                }
              />
            </div>

          </div>

          <div className="complaints-filter-actions">

            <button
              className="complaints-search-btn"
              onClick={handleSearch}
            >
              🔍 Search
            </button>

            <button
              className="complaints-clear-btn"
              onClick={handleClear}
            >
              ⟳ Clear Filters
            </button>

          </div>

        </section>

        {/* CONTENT */}
        <section className="complaints-content-card">

          <div className="complaints-table-heading">

            <div>
              <h2>💬 Complaints</h2>

              <p>
                Showing complaints based on
                your filters
              </p>
            </div>

            <span>
              {complaints.length} complaints
            </span>

          </div>

          {loading ? (
            <div className="no-complaints">
              Loading complaints...
            </div>
          ) : error ? (
            <div className="no-complaints">
              <p>{error}</p>

              <button
                className="complaints-search-btn"
                onClick={fetchComplaints}
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="complaints-table-wrapper">

              <table className="complaints-table">

                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student Name</th>
                    <th>Hostel</th>
                    <th>Laundry No.</th>
                    <th>Submitted On</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {complaints.map(
                    (complaint, index) => (
                      <tr key={complaint.id}>

                        <td>
                          {index + 1}
                        </td>

                        <td>
                          {complaint.studentName}
                        </td>

                        <td>
                          {complaint.hostel}
                        </td>

                        <td>
                          {complaint.laundryNo}
                        </td>

                        <td>
                          {complaint.submittedOn}
                        </td>

                        <td>
                          <span
                            className={`complaint-status ${getStatusClass(
                              complaint.status
                            )}`}
                          >
                            {complaint.status}
                          </span>
                        </td>

                        <td>
                          <button
                            className="view-complaint-btn"
                            onClick={() =>
                              openComplaint(
                                complaint
                              )
                            }
                          >
                            👁 View Complaint
                          </button>
                        </td>

                      </tr>
                    )
                  )}

                </tbody>

              </table>

            </div>
          )}

          {!loading &&
            !error &&
            complaints.length === 0 && (
              <div className="no-complaints">
                No complaints found for the
                selected filters.
              </div>
            )}

        </section>

        <footer className="complaints-footer">
          <span>
            © 2025 Mangla Laundry. All rights
            reserved.
          </span>

          <span>
            Making Laundry Simple
          </span>
        </footer>

      </main>

      {/* ======================================
          COMPLAINT DETAILS PANEL
      ====================================== */}

      {selectedComplaint && (
        <div className="complaint-overlay">

          <aside className="complaint-details-panel">

            <div className="complaint-panel-header">

              <h2>
                Complaint Details
              </h2>

              <button
                className="close-panel-btn"
                onClick={() =>
                  setSelectedComplaint(null)
                }
              >
                ×
              </button>

            </div>

            {/* ID */}
            <div className="complaint-id-box">

              <strong>
                🔴 Complaint ID:{" "}
                {selectedComplaint.complaintId}
              </strong>

              <span>
                Submitted on{" "}
                {formatDateTime(
                  selectedComplaint.rawDate
                )}
              </span>

            </div>

            {/* STUDENT */}
            <div className="complaint-detail-section">

              <h3>
                👤 Student Information
              </h3>

              <p>
                <strong>Name:</strong>{" "}
                {selectedComplaint.studentName}
              </p>

              <p>
                <strong>Hostel:</strong>{" "}
                {selectedComplaint.hostel}
              </p>

              <p>
                <strong>Laundry No.:</strong>{" "}
                {selectedComplaint.laundryNo}
              </p>

              <p>
                <strong>Contact:</strong>{" "}
                {selectedComplaint.contact}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {selectedComplaint.email}
              </p>

            </div>

            {/* COMPLAINT */}
            <div className="complaint-detail-section">

              <h3>
                💬 Complaint Details
              </h3>

              <p>
                <strong>Issue Type:</strong>{" "}
                {selectedComplaint.issueType}
              </p>

              <p>
                <strong>Description:</strong>{" "}
                {selectedComplaint.description}
              </p>

              {selectedComplaint.selectedItemType && (
                <p>
                  <strong>Selected Item:</strong>{" "}
                  {selectedComplaint.selectedItemType}
                </p>
              )}

              {selectedComplaint.selectedItemPhoto && (
                <div
                  style={{
                    marginTop: "15px",
                  }}
                >
                  <strong>
                    📷 Complaint Proof
                  </strong>

                  <img
                    src={
                      selectedComplaint.selectedItemPhoto
                    }
                    alt="Complaint proof"
                    style={{
                      width: "100%",
                      maxHeight: "220px",
                      objectFit: "cover",
                      borderRadius: "10px",
                      marginTop: "10px",
                    }}
                  />
                </div>
              )}

              {!selectedComplaint.selectedItemPhoto &&
                selectedComplaint.complaintImage && (
                  <div
                    style={{
                      marginTop: "15px",
                    }}
                  >
                    <strong>
                      📷 Complaint Image
                    </strong>

                    <img
                      src={
                        selectedComplaint.complaintImage
                      }
                      alt="Complaint"
                      style={{
                        width: "100%",
                        maxHeight: "220px",
                        objectFit: "cover",
                        borderRadius: "10px",
                        marginTop: "10px",
                      }}
                    />
                  </div>
                )}

            </div>

            {/* RECEIPT */}
            <div className="complaint-detail-section">

              <h3>
                🧾 Laundry Receipt
              </h3>

              <button
                className="receipt-btn"
                onClick={
                  handleViewReceipt
                }
              >
                ↗ View Receipt
              </button>

            </div>

            {/* RESPONSE */}
            <div className="complaint-response-section">

              <h3>
                ↩ Response
              </h3>

              <label>
                Your Response
              </label>

              <textarea
                placeholder="Type your response to the student..."
                value={response}
                onChange={(event) =>
                  setResponse(
                    event.target.value
                  )
                }
              />

              <label>
                Update Status
              </label>

              <select
                value={updatedStatus}
                onChange={(event) =>
                  setUpdatedStatus(
                    event.target.value
                  )
                }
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

              <div className="response-actions">

                <button
                  className="cancel-response-btn"
                  onClick={() =>
                    setSelectedComplaint(null)
                  }
                >
                  Cancel
                </button>

                <button
                  className="send-response-btn"
                  onClick={
                    handleSendResponse
                  }
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : "➤ Send Response"}
                </button>

              </div>

            </div>

          </aside>

        </div>
      )}

    </div>
  );
}

export default ResolveComplaints;