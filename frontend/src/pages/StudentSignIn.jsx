
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithPopup,
  signOut,
} from "firebase/auth";

import "../styles/StudentSignIn.css";
import { auth, googleProvider } from "../firebase";
import API_URL from "../api";

function StudentSignIn() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  // =====================================================
  // THAPAR / GOOGLE SIGN IN
  // =====================================================

  const handleThaparSignIn = async () => {
    try {
      setLoading(true);

      console.log("=================================");
      console.log("STARTING STUDENT SIGN IN");
      console.log("=================================");

      // 1. FIREBASE GOOGLE LOGIN

      const result = await signInWithPopup(
        auth,
        googleProvider
      );

      const user = result.user;

      const email = user.email;
      const firebaseUid = user.uid;

      console.log("Firebase UID:", firebaseUid);
      console.log("Google Email:", email);

      // 2. CHECK THAPAR EMAIL

      if (
        !email ||
        !email.toLowerCase().endsWith("@thapar.edu")
      ) {
        await signOut(auth);

        localStorage.removeItem("firebaseUid");
        localStorage.removeItem("studentEmail");
        localStorage.removeItem("firebaseUser");

        alert(
          "Only official @thapar.edu accounts are allowed."
        );

        return;
      }

      console.log(
        "Thapar authentication successful:",
        email
      );

      // 3. SAVE FIREBASE LOGIN

      localStorage.setItem(
        "firebaseUid",
        firebaseUid
      );

      localStorage.setItem(
        "studentEmail",
        email
      );

      localStorage.setItem(
        "firebaseUser",
        JSON.stringify({
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          photo: user.photoURL,
        })
      );

      // 4. CHECK STUDENT IN SQL DATABASE

      console.log(
        "Checking student in SQL database..."
      );

      const url =
        `${API_URL}/api/users/firebase/${encodeURIComponent(
          firebaseUid
        )}`;

      console.log("Database URL:", url);

      const response = await fetch(url);

      console.log(
        "Database response status:",
        response.status
      );

      const data = await response.json();

      console.log(
        "Database response:",
        data
      );

      // 5. FIRST-TIME STUDENT

      if (response.status === 404) {
        console.log(
          "NEW STUDENT - OPENING DETAILS PAGE"
        );

        localStorage.setItem(
          "pendingStudentEmail",
          email
        );

        localStorage.setItem(
          "firebaseUid",
          firebaseUid
        );

        localStorage.removeItem(
          "userId"
        );

        localStorage.removeItem(
          "studentProfile"
        );

        localStorage.removeItem(
          "studentProfileCompleted"
        );

        navigate("/student-details", {
          replace: true,
        });

        return;
      }

      // 6. OTHER BACKEND ERRORS

      if (!response.ok) {
        throw new Error(
          data.message ||
          "Unable to check student profile."
        );
      }

      // 7. EXISTING STUDENT

      if (
        data.success === true &&
        data.data
      ) {
        console.log(
          "EXISTING STUDENT FOUND"
        );

        localStorage.setItem(
          "userId",
          String(data.data.user_id)
        );

        localStorage.setItem(
          "studentProfile",
          JSON.stringify(data.data)
        );

        localStorage.setItem(
          "studentProfileCompleted",
          "true"
        );

        localStorage.removeItem(
          "pendingStudentEmail"
        );

        console.log(
          "Opening Student Dashboard..."
        );

        navigate("/student-dashboard", {
          replace: true,
        });

        return;
      }

      throw new Error(
        "Invalid student database response."
      );

    } catch (error) {
      console.error(
        "================================="
      );

      console.error(
        "STUDENT SIGN IN ERROR"
      );

      console.error(error);

      console.error(
        "================================="
      );

      // User closed popup

      if (
        error.code ===
        "auth/popup-closed-by-user"
      ) {
        return;
      }

      // Popup blocked

      if (
        error.code ===
        "auth/popup-blocked"
      ) {
        alert(
          "Google login popup was blocked. Please allow popups for this site."
        );

        return;
      }

      // Backend connection error

      if (
        error.message &&
        error.message.includes("Failed to fetch")
      ) {
        alert(
          "Unable to connect to backend. Make sure backend server is running on port 5000."
        );

        return;
      }

      alert(
        error.message ||
        "Google Sign-In failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="signin-page">

      <div className="signin-overlay"></div>

      {/* BRAND */}

      <div className="signin-brand">

        <div className="signin-brand-logo">
          👕
        </div>

        <div>
          <h2>
            CLOTH <span>TRACER</span>
          </h2>

          <p>
            SMART LAUNDRY SYSTEM
          </p>
        </div>

      </div>

      {/* SIGN IN CARD */}

      <div className="signin-card">

        <div className="signin-icon">
          👕
        </div>

        <h1>
          Student Sign Up
        </h1>

        <p className="signin-subtitle">
          Sign Up using your official Thapar account
        </p>

        {/* THAPAR BUTTON */}

        <button
          className="thapar-signin-button"
          onClick={handleThaparSignIn}
          disabled={loading}
        >

          <span className="thapar-logo">
            T
          </span>

          <span>
            {loading
              ? "Checking account..."
              : "Sign up with Thapar Email"}
          </span>

          {!loading && (
            <span className="signin-arrow">
              →
            </span>
          )}

        </button>

        {/* INFORMATION */}

        <div className="signin-info">

          <span>✓</span>

          <p>
            Only official{" "}
            <strong>@thapar.edu</strong>{" "}
            accounts are allowed.
          </p>

        </div>

        {/* NOTE */}

        <p className="signin-note">
          New students will be asked to complete
          their profile after authentication.
        </p>

        {/* BACK HOME */}

        <button
          className="back-home"
          onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>

      </div>

      {/* FOOTER */}

      <p className="signin-footer">
        ©️ 2026 CLOTH TRACER · Mangla Laundry
      </p>

    </div>
  );
}

export default StudentSignIn;
