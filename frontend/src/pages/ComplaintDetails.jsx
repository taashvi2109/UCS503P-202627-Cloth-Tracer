import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/ComplaintDetails.css";

function ComplaintDetails() {
  const navigate = useNavigate();
  const location = useLocation();

  const complaint = location.state;

  // Agar complaint state ke through nahi aayi
  if (!complaint) {
    return (
      <div className="complaint-details-page">
        <header className="cd-header">
          <button
            className="cd-back-button"
            onClick={() => navigate("/view-complaints")}
          >
            ←
          </button>

          <div className="cd-heading">
            <h1>Complaint Details</h1>
            <p>View your complaint details</p>
          </div>
        </header>

        <main className="cd-content">
          <section className="cd-main-card">
            <h3>Complaint details not found.</h3>
            <p>Please go back and select a complaint again.</p>
          </section>
        </main>
      </div>
    );
  }

  // Backend se actual values
  const complaintId =
    complaint.complaint_id || complaint.id || "—";

  const issueType =
    complaint.issue_type ||
    complaint.title ||
    "Complaint";

  const description =
    complaint.description ||
    "No description provided.";

  const name =
    complaint.name ||
    complaint.student_name ||
    "—";

  const phone =
    complaint.phone_number ||
    complaint.phone ||
    "—";

  const email =
    complaint.email || "—";

  const hostel =
    complaint.hostel || "—";

  const slipNumber =
    complaint.slip_number || "—";

  const status =
    complaint.status || "Open";

  const adminResponse =
    complaint.admin_response ||
    "";

  // Complaint submit ke time selected item frontend se bhi aa sakta hai
  const selectedItem =
    complaint.selected_item_type ||
    complaint.selectedItem?.item_type ||
    "";

  const selectedPhoto =
    complaint.selected_item_photo ||
    complaint.selectedItem?.image_urls?.[0] ||
    complaint.selectedItemPhoto ||
    null;

  // Date formatting
  const complaintDate = complaint.created_at
    ? new Date(complaint.created_at).toLocaleDateString(
        "en-GB",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      )
    : complaint.date || "—";

  const complaintTime = complaint.created_at
    ? new Date(complaint.created_at).toLocaleTimeString(
        "en-US",
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      )
    : complaint.time || "";

  const responseDate = complaint.updated_at
    ? new Date(complaint.updated_at).toLocaleDateString(
        "en-GB",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      )
    : "";

  const responseTime = complaint.updated_at
    ? new Date(complaint.updated_at).toLocaleTimeString(
        "en-US",
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      )
    : "";

  const normalizedStatus = status.toLowerCase();

  const isResolved =
    normalizedStatus === "resolved";

  const isRejected =
    normalizedStatus === "rejected";

  return (
    <div className="complaint-details-page">

      {/* ================= HEADER ================= */}

      <header className="cd-header">

        <button
          className="cd-back-button"
          onClick={() => navigate("/view-complaints")}
        >
          ←
        </button>

        <div className="cd-heading">
          <h1>Complaint Details</h1>

          <p>
            View your complaint details
          </p>
        </div>

        <div className="cd-header-icons">

          <button
            className="cd-notification"
            onClick={() => navigate("/Notifications")}
          >
            ♧
            <span>3</span>
          </button>

          <button className="cd-profile">
            ●
          </button>

        </div>

      </header>


      {/* ================= MAIN ================= */}

      <main className="cd-content">

        <section className="cd-main-card">

          {/* ================= TOP ================= */}

          <div className="cd-top">

            <div className="cd-main-icon">
              ▤
              <span>!</span>
            </div>

            <div className="cd-top-info">

              <span className="cd-label">
                Complaint ID
              </span>

              <h2>
                #{complaintId}
              </h2>

              <h3>
                {issueType}
              </h3>

              <p>
                ▣ &nbsp;
                {complaintDate}

                {complaintTime && (
                  <>
                    {" • "}
                    {complaintTime}
                  </>
                )}
              </p>

            </div>

            <div className="cd-resolved">
              {isResolved ? "✓" : "◷"} {status}
            </div>

          </div>


          {/* ================= CONTACT ================= */}

          <div className="cd-contact-grid">

            <div className="cd-contact-card">

              <h3>
                ♙ &nbsp; Your Details
              </h3>

              <div>
                <span>Name</span>
                <strong>{name}</strong>
              </div>

              <div>
                <span>Phone Number</span>
                <strong>{phone}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{email}</strong>
              </div>

              <div>
                <span>Hostel</span>
                <strong>{hostel}</strong>
              </div>

            </div>


            <div className="cd-contact-card">

              <h3>
                ▤ &nbsp; Laundry Details
              </h3>

              <div>
                <span>Laundry Name</span>
                <strong>Mangla Laundry</strong>
              </div>

              <div>
                <span>Laundry Phone</span>
                <strong>9876543210</strong>
              </div>

              <div>
                <span>Laundry Slip Number</span>
                <strong>{slipNumber}</strong>
              </div>

              {selectedItem && (
                <div>
                  <span>Reported Item</span>
                  <strong>{selectedItem}</strong>
                </div>
              )}

            </div>

          </div>


          {/* ================= COMPLAINT ================= */}

          <section className="cd-section">

            <h3>Your Complaint</h3>

            <div className="cd-description">
              {description}
            </div>

          </section>


          {/* ================= PHOTO ================= */}

          {selectedPhoto && (
            <section className="cd-section">

              <h3>Attached Photo</h3>

              <div
                className="cd-photo-placeholder"
                style={{
                  overflow: "hidden",
                  padding: 0,
                }}
              >
                <img
                  src={selectedPhoto}
                  alt={selectedItem || "Complaint proof"}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </div>

            </section>
          )}


          {/* ================= RESPONSE ================= */}

          {adminResponse && (
            <section className="cd-response-section">

              <div className="cd-response-header">

                <h3>
                  Mangla Laundry Response
                </h3>

                <span>
                  ✓ Response received
                </span>

              </div>

              {(responseDate || responseTime) && (
                <p className="cd-response-date">
                  ▣ &nbsp;
                  {responseDate}

                  {responseTime && (
                    <>
                      {" • "}
                      {responseTime}
                    </>
                  )}
                </p>
              )}

              <div className="cd-response-box">
                {adminResponse}
              </div>

            </section>
          )}


          {/* ================= STATUS ================= */}

          <section className="cd-status-section">

            <h3>Status</h3>

            <div className="cd-status">

              <span>
                {isResolved ? "✓" : isRejected ? "✕" : "◷"}
              </span>

              <strong>
                {status}
              </strong>

            </div>

            <p>
              {isResolved
                ? "Your complaint has been resolved."
                : isRejected
                ? "Your complaint has been rejected."
                : "Your complaint is being reviewed by the laundry."}
            </p>

          </section>

        </section>


        {/* ================= HELP ================= */}

        <section className="cd-help">

          <button
            onClick={() => navigate("/raise-complaint")}
          >
            🎧 &nbsp; Need More Help?
          </button>

          <p>
            Still not satisfied? Raise again or contact us.
          </p>

        </section>

      </main>

    </div>
  );
}

export default ComplaintDetails;