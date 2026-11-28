import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/StaffLogin.css";

function StaffLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleStaffLogin = (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter staff email and password.");
      return;
    }

    // Firebase staff authentication will be connected here.

    navigate("/staff-dashboard");
  };

  return (
    <div className="staff-auth-page">

      <div className="staff-overlay"></div>


      {/* BRAND */}
      <div className="staff-brand">

        <div className="staff-brand-symbol">
          👕
        </div>

        <div>
          <h2>
            CLOTH <span>TRACER</span>
          </h2>

          <p>SMART LAUNDRY SYSTEM</p>
        </div>

      </div>


      {/* CARD */}
      <div className="staff-card">

        <div className="staff-icon">
          🛡️
        </div>

        <h1>Staff Login</h1>

        <p className="staff-subtitle">
          Authorized staff access to Mangla Laundry
        </p>


        <form onSubmit={handleStaffLogin}>

          {/* EMAIL */}

          <label>
            Staff Email
          </label>

          <div className="staff-input">

            <span>✉</span>

            <input
              type="email"
              placeholder="Enter staff email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />

          </div>


          {/* PASSWORD */}

          <label>
            Password
          </label>

          <div className="staff-input">

            <span>🔒</span>

            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
            />

          </div>


          {/* LOGIN */}

          <button
            type="submit"
            className="staff-login-button"
          >
            <span>Login to Staff Portal</span>

            <span>→</span>
          </button>

        </form>


        <div className="staff-security">

          <span>✓</span>

          <p>
            Authorized personnel only
          </p>

        </div>


        <button
          className="staff-back"
          onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>

      </div>


      <p className="staff-footer">
        ©️ 2026 CLOTH TRACER · Mangla Laundry
      </p>

    </div>
  );
}

export default StaffLogin;