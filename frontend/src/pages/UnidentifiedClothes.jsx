
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/UnidentifiedClothes.css";
import API_URL from "../api";

const AI_API_URL = "https://meticulous-intuition-production-3163de5e.up.railway.app";

function UnidentifiedClothes() {
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [unidentifiedId, setUnidentifiedId] = useState(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Please select a JPG or PNG image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setMatches([]);
    setError("");
    setSuccess("");
    setUnidentifiedId(null);
  };

  const handleFindMatches = async () => {
    if (!selectedFile) {
      setError("Please upload an unidentified clothing image first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");
      setMatches([]);

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(
        `${AI_API_URL}/match-clothes`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.message ||
          "AI matching failed."
        );
      }

      // Accept the response structure returned by the AI API.
      const resultMatches =
        data.matches ||
        data.candidates ||
        data.results ||
        [];

      setMatches(resultMatches);

      setUnidentifiedId(
        data.unidentified_id || null
      );

      if (resultMatches.length === 0) {
        setSuccess(
          "No matching students were found. Try a clearer image."
        );
      } else {
        setSuccess(
          `${resultMatches.length} possible match(es) found. Please review carefully.`
        );
      }

    } catch (err) {
      console.error("AI MATCHING ERROR:", err);

      setError(
        err.message ||
        "Unable to connect to AI Matching API."
      );

    } finally {
      setLoading(false);
    }
  };

  const getScore = (item) => {
    const score =
      item.similarity_score ??
      item.similarity ??
      item.score ??
      0;

    const percentage =
      Number(score) <= 1
        ? Number(score) * 100
        : Number(score);

    return `${percentage.toFixed(2)}%`;
  };

  const getImage = (item) =>
    item.image_url ||
    item.matched_image_url ||
    item.photo_url ||
    "";

  const getStudentName = (item) =>
    item.name ||
    item.student_name ||
    "Student";

  const getRollNumber = (item) =>
    item.roll_number || "Not available";

  const getHostel = (item) =>
    item.hostel || "Not available";

  const getClothType = (item) =>
    item.item_type ||
    item.clothes_type ||
    "Clothing item";

  const handleLogout = () => {
    localStorage.removeItem("adminId");
    localStorage.removeItem("adminEmail");
    navigate("/admin-login");
  };

  return (
    <div className="unidentified-page">

      {/* SIDEBAR */}

      <aside className="unidentified-sidebar">

        <h2>
          Mangla<br />Laundry
        </h2>

        <p>Admin Portal</p>

        <nav>
          <a href="/admin-dashboard">⌂ Dashboard</a>

          <a href="/laundry-management">
            ♜ Laundry Management
          </a>

          <a href="/students">♟ Students</a>

          <a href="/hostels">▣ Hostels</a>

          <a className="active" href="/unidentified-clothes">
            🔍 AI Lost & Found
          </a>

          <a href="/send-notification">
            🔔 Notifications
          </a>

          <a href="/admin-complaints">
            ▣ Complaints
          </a>

          <a href="/reports">▥ Reports</a>

          <a href="/settings">⚙ Settings</a>
        </nav>

        <button
          className="logout"
          onClick={handleLogout}
        >
          ⇥ Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}

      <main className="unidentified-main">

        <header className="unidentified-topbar">
          <span className="menu-icon">☰</span>
          <span>👤 Admin ⌄</span>
        </header>

        {/* HEADING */}

        <div className="page-heading">

          <div>
            <h1>🔍 AI Lost & Found</h1>

            <p>
              Identify unclaimed clothes using AI-powered
              image matching.
            </p>
          </div>

          <div className="breadcrumb">
            Dashboard › AI Lost & Found
          </div>

        </div>

        {/* UPLOAD */}

        <section className="upload-card">

          <h2>Upload Unidentified Clothing</h2>

          <p className="section-description">
            Upload a photograph of the garment found by laundry staff.
          </p>

          <div className="upload-layout">

            <label className="upload-box">

              {preview ? (
                <img
                  src={preview}
                  alt="Unidentified garment preview"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "220px",
                    objectFit: "contain",
                    borderRadius: "8px"
                  }}
                />
              ) : (
                <>
                  <span style={{ fontSize: "38px" }}>
                    📸
                  </span>

                  <span className="upload-text">
                    Drag and drop an image here
                    <br />
                    or
                  </span>
                </>
              )}

              <span className="choose-file">
                Choose File
              </span>

              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleFileChange}
              />

              <small>
                {selectedFile
                  ? selectedFile.name
                  : "JPG, PNG · Maximum 5 MB"}
              </small>

            </label>

            <div className="tips-box">

              <h3>Tips for better results</h3>

              <ul>
                <li>Upload a clear, well-lit photograph.</li>
                <li>Keep the complete garment visible.</li>
                <li>Include unique prints, labels and patterns.</li>
                <li>Avoid blurry or heavily cropped images.</li>
              </ul>

            </div>

          </div>

          <button
            className="find-matches-btn"
            onClick={handleFindMatches}
            disabled={loading || !selectedFile}
          >
            {loading
              ? "Analyzing Image..."
              : "🔍 Find Matching Students"}
          </button>

          {error && (
            <div className="match-error">
              {error}
            </div>
          )}

          {success && (
            <div className="match-success">
              {success}
            </div>
          )}

        </section>

        {/* MATCH RESULTS */}

        <section className="matching-card">

          <h2>AI Matching Results</h2>

          <p>
            Potential matches from student-submitted clothing images.
          </p>

          {loading && (
            <div className="empty-dashboard-message">
              AI is analyzing the clothing image. Please wait...
            </div>
          )}

          {!loading && matches.length === 0 && (
            <div className="empty-dashboard-message">
              Upload an unidentified garment and click Find Matching Students.
            </div>
          )}

          {!loading && matches.length > 0 && (

            <div className="candidate-grid">

              {matches.map((item, index) => (

                <div
                  className="candidate-card"
                  key={
                    item.user_id ||
                    item.candidate_id ||
                    index
                  }
                >

                  {getImage(item) ? (
                    <img
                      src={getImage(item)}
                      alt="Matched student garment"
                    />
                  ) : (
                    <div className="candidate-placeholder">
                      👕
                    </div>
                  )}

                  <div className="candidate-info">

                    <h3>
                      {getStudentName(item)}
                    </h3>

                    <p>
                      Roll No: {getRollNumber(item)}
                    </p>

                    <p>
                      Hostel: {getHostel(item)}
                    </p>

                    <p>
                      Clothing: {getClothType(item)}
                    </p>

                    <div className="similarity-score">
                      Similarity: {getScore(item)}
                    </div>

                    <small>
                      Candidate {index + 1}
                    </small>

                  </div>

                </div>

              ))}

            </div>

          )}

          {matches.length > 0 && (
            <div className="admin-review-note">
              <strong>Admin Review Required</strong>
              <p>
                Similarity indicates visual resemblance, not proof
                of ownership. Verify candidates before notifying students.
              </p>
            </div>
          )}

        </section>

        {/* FOOTER */}

        <footer>
          <span>
            © 2026 Mangla Laundry. All rights reserved.
          </span>

          <span>
            Making Laundry Simple
          </span>
        </footer>

      </main>

    </div>
  );
}

export default UnidentifiedClothes;
