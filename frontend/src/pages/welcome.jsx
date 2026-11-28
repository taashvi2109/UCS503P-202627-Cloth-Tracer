
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/welcome.css";

function Welcome() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState("student");

  const handleContinue = () => {
    if (selectedRole === "student") {
      navigate("/student-signin");
    } else {
      navigate("/admin-login");
    }
  };

  return (
    <div className="landing-page">

      <header className="header">
        <div className="brand">
          <div className="brand-logo">
            <div className="hanger-hook"></div>
            <div className="shirt-logo">
              <div className="shirt-neck"></div>
            </div>
            <div className="brand-wave"></div>
            <span className="brand-bubble bubble1"></span>
            <span className="brand-bubble bubble2"></span>
          </div>

          <div className="brand-text">
            <h2>
              CLOTH <span>TRACER</span>
            </h2>
            <p>SMART LAUNDRY SYSTEM</p>
          </div>
        </div>
      </header>

      <main className="main-section">

        <div className="main-logo">
          <div className="big-hook"></div>
          <div className="big-shirt">
            <div className="big-shirt-neck"></div>
          </div>
          <div className="big-wave"></div>
          <span className="main-bubble bubble-a"></span>
          <span className="main-bubble bubble-b"></span>
          <span className="main-bubble bubble-c"></span>
        </div>

        <h1>
          CLOTH <span>TRACER</span>
        </h1>

        <div className="tagline">
          TRACK. TRUST. TAKE BACK.
        </div>

        <div className="tagline-line"></div>

        <p className="description">
          Because your clothes
          <br />
          deserve care &amp; clarity.
        </p>

        <div className="laundry-name">
          <span>•</span>
          <strong>Mangla Laundry</strong>
          <span>•</span>
        </div>

        <p className="system-title">
          Smart Laundry Management System
        </p>

        <section className="login-card">

          <h2>Sign Up to Continue</h2>

          <div className="card-line"></div>

          <p className="login-as">
            Select your role
          </p>

          {/* ROLE SELECTION */}

          <div className="role-buttons">

            <button
              className={`role-button ${
                selectedRole === "student" ? "active" : ""
              }`}
              onClick={() => setSelectedRole("student")}
            >
              <span className="user-icon">♙</span>
              <span>Student</span>
            </button>

            <button
              className={`role-button ${
                selectedRole === "staff" ? "active" : ""
              }`}
              onClick={() => setSelectedRole("staff")}
            >
              <span className="admin-icon">♢</span>
              <span>Staff</span>
            </button>

          </div>

          <div className="login-info">
            <p>
              Students sign in with their
              official Thapar account
            </p>

            <p>
              Staff members use their authorized
              staff credentials
            </p>
          </div>

          {/* SINGLE CONTINUE BUTTON */}

          <button
            className="login-button"
            onClick={handleContinue}
          >
            <span className="login-arrow">→</span>
            Continue as {selectedRole === "student" ? "Student" : "Staff"}
          </button>

          <p className="login-footnote">
            Secure access for authorized users
          </p>

        </section>
      </main>
    </div>
  );
}

export default Welcome;
