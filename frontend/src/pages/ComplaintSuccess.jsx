import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ComplaintSuccess.css";

function ComplaintSuccess() {
  const navigate = useNavigate();

  const complaint = JSON.parse(
    localStorage.getItem("complaintData") || "{}"
  );

  const complaintId =
    complaint.complaintId || "CMP-250525-00127";

  const category =
    complaint.category || "Clothes Damaged";

  const description =
    complaint.description ||
    "The bedsheet I received has a tear in the middle.";

  const dateOfIssue =
    complaint.dateOfIssue || "24 May 2025";

  const receiptId =
    complaint.receiptId || "ORD-250524-0098";

  const photos = complaint.photos || 0;

  const name =
    complaint.name || "Student";

  const phone =
    complaint.phone || "Not provided";

  const submittedAt =
    complaint.submittedAt || "25 May 2025, 11:25 AM";

  return (
    <div className="complaint-success-page">

      {/* ================= HEADER ================= */}

      <header className="success-header">

        <div className="success-brand">

          <div className="success-logo">
            🧺
          </div>

          <div>
            <h1>Mangla Laundry</h1>
            <p>Clean Clothes, Happy You!</p>
          </div>

        </div>

      </header>


      {/* ================= SUCCESS MESSAGE ================= */}

      <section className="success-message">

        <div className="success-check">
          ✓
        </div>

        <h2>
          Your Complaint Has Been Submitted!
        </h2>

        <p>
          Thank you for bringing this to our attention.
        </p>

        <p>
          We will look into it and get back to you soon.
        </p>

      </section>


      {/* ================= MAIN CARD ================= */}

      <main className="complaint-success-card">

        {/* ================= COMPLAINT HEADER ================= */}

        <div className="complaint-top">

          <div className="complaint-icon">
            🧾
          </div>

          <div className="complaint-id">

            <span>
              Complaint ID
            </span>

            <strong>
              {complaintId}
            </strong>

            <small>
              Submitted on {submittedAt}
            </small>

          </div>

          <div className="submitted-badge">
            ✓ Submitted
          </div>

        </div>


        {/* ================= COMPLAINT DETAILS ================= */}

        <section className="details-section">

          <h3>
            Complaint Details
          </h3>


          <div className="detail-row">

            <div className="detail-label">
              <span>▦</span>
              Category
            </div>

            <div className="detail-value">
              {category}
            </div>

          </div>


          <div className="detail-row">

            <div className="detail-label">
              <span>✎</span>
              Description
            </div>

            <div className="detail-value description-value">
              {description}
            </div>

          </div>


          <div className="detail-row">

            <div className="detail-label">
              <span>📅</span>
              Date of Issue
            </div>

            <div className="detail-value">
              {dateOfIssue}
            </div>

          </div>


          <div className="detail-row">

            <div className="detail-label">
              <span>▤</span>
              Order / Receipt ID
            </div>

            <div className="detail-value">
              {receiptId}
            </div>

          </div>


          <div className="detail-row">

            <div className="detail-label">
              <span>▧</span>
              Photos Uploaded
            </div>

            <div className="detail-value">
              {photos} Photo{photos === 1 ? "" : "s"}
            </div>

          </div>

        </section>


        {/* ================= WHAT'S NEXT ================= */}

        <section className="next-section">

          <div className="next-icon">
            🎧
          </div>

          <div>

            <h4>
              What's Next?
            </h4>

            <p>
              Our laundry team will review your complaint
              and get back to you within 24–48 hours.
            </p>

            <p>
              You can check the status of your complaint
              from the complaints section.
            </p>

          </div>

        </section>


        {/* ================= CONTACT INFORMATION ================= */}

        <section className="contact-section">

          <h3>
            Contact Information
          </h3>

          <div className="contact-row">

            <div className="contact-item">

              <div className="contact-icon">
                ♙
              </div>

              <div>
                <span>
                  Name
                </span>

                <strong>
                  {name}
                </strong>
              </div>

            </div>


            <div className="contact-item">

              <div className="contact-icon">
                ☎
              </div>

              <div>
                <span>
                  Phone Number
                </span>

                <strong>
                  {phone}
                </strong>
              </div>

            </div>

          </div>

        </section>


        {/* ================= ACTION BUTTONS ================= */}

        <div className="success-actions">

          <button
            type="button"
            className="download-button"
            onClick={() => window.print()}
          >
            ↓ &nbsp; Download Receipt
          </button>


          <button
            type="button"
            className="home-button"
            onClick={() =>
              navigate("/student-dashboard")
            }
          >
            ⌂ &nbsp; Back to Home
          </button>

        </div>

      </main>

    </div>
  );
}

export default ComplaintSuccess;