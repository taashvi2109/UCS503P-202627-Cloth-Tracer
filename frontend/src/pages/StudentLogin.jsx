import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithPopup,
  signOut,
} from "firebase/auth";

import {
  auth,
  googleProvider,
} from "../firebase";

import API_URL from "../api";

import "../styles/StudentLogin.css";


function StudentLogin() {

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);


  // =====================================================
  // STUDENT LOGIN
  // =====================================================

  const handleThaparSignIn = async () => {

    try {

      setLoading(true);

      console.log("=================================");
      console.log("STARTING STUDENT LOGIN");
      console.log("=================================");


      // ---------------------------------------------------
      // 1. FIREBASE LOGIN
      // ---------------------------------------------------

      const result = await signInWithPopup(
        auth,
        googleProvider
      );

      const user = result.user;


      console.log("Firebase User:", user);
      console.log("Firebase UID:", user.uid);
      console.log("Firebase Email:", user.email);


      // ---------------------------------------------------
      // 2. CHECK THAPAR EMAIL
      // ---------------------------------------------------

      if (
        !user.email ||
        !user.email
          .toLowerCase()
          .endsWith("@thapar.edu")
      ) {

        alert(
          "Please use your official @thapar.edu account."
        );

        await signOut(auth);

        return;
      }


      const firebaseUid = user.uid;
      const email = user.email;


      // ---------------------------------------------------
      // 3. SAVE LOGIN INFORMATION
      // ---------------------------------------------------

      localStorage.setItem(
        "firebaseUid",
        firebaseUid
      );

      localStorage.setItem(
        "studentEmail",
        email
      );


      // IMPORTANT:
      // Old profile flags ko remove kar rahe hain.
      // Database decide karega user new hai ya existing.

      localStorage.removeItem(
        "pendingStudentEmail"
      );


      // ---------------------------------------------------
      // 4. CHECK DATABASE
      // ---------------------------------------------------

      console.log(
        "Checking database for student..."
      );

      console.log(
        "URL:",
        `${API_URL}/api/users/firebase/${encodeURIComponent(
          firebaseUid
        )}?email=${encodeURIComponent(email)}`
      );


      const response = await fetch(
        `${API_URL}/api/users/firebase/${encodeURIComponent(
          firebaseUid
        )}?email=${encodeURIComponent(email)}`
      );


      console.log(
        "Database response status:",
        response.status
      );


      const data = await response.json();


      console.log(
        "Database response:",
        data
      );


      // ---------------------------------------------------
      // 5. BACKEND ERROR
      // ---------------------------------------------------

      if (!response.ok) {

        throw new Error(
          data.message ||
          "Unable to check student profile."
        );

      }


      // ===================================================
      // 6. EXISTING STUDENT
      // ===================================================

      if (
        data.success === true &&
        data.exists === true &&
        data.data
      ) {

        console.log(
          "================================="
        );

        console.log(
          "EXISTING STUDENT FOUND"
        );

        console.log(
          "User ID:",
          data.data.user_id
        );

        console.log(
          "Email:",
          data.data.email
        );

        console.log(
          "================================="
        );


        // Save SQL user ID
        localStorage.setItem(
          "userId",
          String(data.data.user_id)
        );


        // Save complete profile locally
        // only for frontend convenience.
        // SQL remains the real database.

        localStorage.setItem(
          "studentProfile",
          JSON.stringify(data.data)
        );


        localStorage.setItem(
          "studentProfileCompleted",
          "true"
        );


        // No pending profile required
        localStorage.removeItem(
          "pendingStudentEmail"
        );


        console.log(
          "Opening student dashboard..."
        );


        // ⭐ EXISTING USER = DIRECT DASHBOARD

        navigate(
          "/student-dashboard",
          {
            replace: true
          }
        );


        return;
      }


      // ===================================================
      // 7. NEW STUDENT
      // ===================================================

      console.log(
        "================================="
      );

      console.log(
        "NEW STUDENT"
      );

      console.log(
        "Opening Student Details..."
      );

      console.log(
        "================================="
      );


      // Only new students get pending email

      localStorage.setItem(
        "pendingStudentEmail",
        email
      );


      navigate(
        "/student-details",
        {
          replace: true
        }
      );

    }

    catch (error) {

      console.error(
        "================================="
      );

      console.error(
        "STUDENT LOGIN ERROR"
      );

      console.error(
        error
      );

      console.error(
        "================================="
      );


      alert(
        error.message ||
        "Unable to login. Please try again."
      );

    }

    finally {

      setLoading(false);

    }

  };


  // =====================================================
  // SIGN OUT
  // =====================================================

  const handleSignOut = async () => {

    try {

      await signOut(auth);


      // Clear frontend session

      localStorage.removeItem(
        "firebaseUid"
      );

      localStorage.removeItem(
        "studentEmail"
      );

      localStorage.removeItem(
        "pendingStudentEmail"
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


      navigate(
        "/student-login",
        {
          replace: true
        }
      );

    }

    catch (error) {

      console.error(
        "Sign Out Error:",
        error
      );

      alert(
        "Unable to sign out. Please try again."
      );

    }

  };


  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="auth-page">

      <div className="auth-overlay"></div>


      {/* BRAND */}

      <div className="auth-brand">

        <div className="brand-symbol">

          <div className="hanger-hook"></div>

          <div className="shirt-symbol">

            <div className="shirt-neck"></div>

          </div>

          <div className="brand-wave"></div>

          <span></span>
          <span></span>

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


      {/* LOGIN CARD */}

      <div className="auth-card student-card">

        <div className="auth-icon student-icon">
          👕
        </div>


        <h1>
          Student Login
        </h1>


        <p className="auth-subtitle">
          Sign in to access your CLOTH TRACER account
        </p>


        {/* LOGIN */}

        <button
          className="thapar-auth-button"
          onClick={handleThaparSignIn}
          disabled={loading}
        >

          <span className="thapar-logo">
            T
          </span>


          <span>

            {loading
              ? "Checking account..."
              : "Continue with Thapar Email"}

          </span>


          {!loading && (

            <span className="auth-arrow">
              →
            </span>

          )}

        </button>


        {/* VERIFIED */}

        <div className="verified-message">

          <span>
            ✓
          </span>

          <p>

            Use your official{" "}

            <strong>
              @thapar.edu
            </strong>{" "}

            account

          </p>

        </div>


        <p className="auth-note">

          New students will be asked to complete
          their profile after authentication.

        </p>


        {/* BACK */}

        <button
          className="back-home"
          onClick={() => navigate("/")}
        >

          ← Back to Home

        </button>


        {/* SIGN OUT */}

        <button
          type="button"
          onClick={handleSignOut}
          style={{
            marginTop: "15px",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "#777",
            fontSize: "14px",
          }}
        >

          Sign Out

        </button>

      </div>


      <p className="auth-footer">

        ©️ 2026 CLOTH TRACER · Mangla Laundry

      </p>

    </div>

  );

}


export default StudentLogin;