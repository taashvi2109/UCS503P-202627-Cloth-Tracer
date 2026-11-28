import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [adminEmail, setAdminEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");

    if (!adminEmail.trim() || !password) {
      setMessage("Please enter Admin Email and Password");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/admin/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            admin_id: adminEmail.trim(),
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Invalid Admin Email or Password");
        return;
      }

      // Save admin login information
      localStorage.setItem("adminId", data.data.admin_id);
      localStorage.setItem("adminEmail", data.data.email);

      setMessage("Login successful");

      // Open Admin Dashboard
      setTimeout(() => {
        navigate("/admin-dashboard");
      }, 500);

    } catch (error) {
      console.error("ADMIN LOGIN ERROR:", error);
      setMessage(
        "Unable to connect to server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page">

      {/* LEFT SECTION */}
      <div className="admin-left">

        <div className="brand-section">
          <div className="brand-icon">🧺</div>

          <h1>Cloth Tracer</h1>

          <p>Smart Laundry Management System</p>
        </div>

        <div className="features">

          <div className="feature">
            <span>✓</span>
            <p>Manage laundry orders easily</p>
          </div>

          <div className="feature">
            <span>✓</span>
            <p>Track clothes using QR code</p>
          </div>

          <div className="feature">
            <span>✓</span>
            <p>Monitor washing and delivery status</p>
          </div>

          <div className="feature">
            <span>✓</span>
            <p>Manage students and complaints</p>
          </div>

        </div>
      </div>


      {/* RIGHT SECTION */}
      <div className="admin-right">

        <div className="login-card">

          <div className="login-icon">🔐</div>

          <h2>Admin Login</h2>

          <p className="login-subtitle">
            Login to manage laundry services
          </p>


          <form onSubmit={handleLogin}>

            {/* ADMIN EMAIL */}
            <div className="input-group">

              <label htmlFor="adminEmail">
                Admin Email
              </label>

              <input
                id="adminEmail"
                type="email"
                placeholder="Enter Admin Email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
              />

            </div>


            {/* PASSWORD */}
            <div className="input-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="password-box">

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                  type="button"
                  className="show-btn"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>


            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="login-btn"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>


          {/* MESSAGE */}
          {message && (
            <p
              className={
                message === "Login successful"
                  ? "message success"
                  : "message error"
              }
            >
              {message}
            </p>
          )}


          {/* DEMO CREDENTIALS */}
          <p className="demo-text">
            Demo Email: <b>admin@clothtracer.com</b>
            <br />
            Password: <b>Admin@123</b>
          </p>

        </div>

      </div>

    </div>
  );
}

export default AdminLogin;