import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Settings.css";

function Settings() {
  const navigate = useNavigate();

  return (
    <div className="settings-page">

      <header className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your admin portal preferences and account settings.</p>
        </div>

        <button
          className="settings-back-btn"
          onClick={() => navigate("/admin-dashboard")}
        >
          ← Back to Dashboard
        </button>
      </header>


      <main className="settings-content">

        <section className="settings-section">

          <div className="settings-section-title">
            <div className="settings-section-icon">
              ◉
            </div>

            <div>
              <h2>Admin Account</h2>
              <p>Information about the currently logged-in administrator.</p>
            </div>
          </div>

          <div className="settings-info-grid">

            <div className="settings-info-box">
              <span>Admin Email</span>
              <strong>
                {localStorage.getItem("adminEmail") ||
                  "admin@clothtracer.com"}
              </strong>
            </div>

            <div className="settings-info-box">
              <span>Account Type</span>
              <strong>Administrator</strong>
            </div>

          </div>

        </section>


        <section className="settings-section">

          <div className="settings-section-title">
            <div className="settings-section-icon">
              🔔
            </div>

            <div>
              <h2>Notifications</h2>
              <p>Manage how administrative alerts are displayed.</p>
            </div>
          </div>

          <div className="settings-option">

            <div>
              <strong>Complaint Alerts</strong>
              <p>
                Receive alerts when students submit new complaints.
              </p>
            </div>

            <div className="settings-toggle active">
              <div></div>
            </div>

          </div>


          <div className="settings-option">

            <div>
              <strong>Laundry Submission Alerts</strong>
              <p>
                Show notifications for newly submitted laundry records.
              </p>
            </div>

            <div className="settings-toggle active">
              <div></div>
            </div>

          </div>

        </section>


        <section className="settings-section">

          <div className="settings-section-title">
            <div className="settings-section-icon">
              🛡
            </div>

            <div>
              <h2>System</h2>
              <p>Basic information about the Cloth Tracer system.</p>
            </div>
          </div>

          <div className="settings-system-list">

            <div>
              <span>Application</span>
              <strong>Cloth Tracer</strong>
            </div>

            <div>
              <span>Portal</span>
              <strong>Admin Portal</strong>
            </div>

            <div>
              <span>Version</span>
              <strong>1.0.0</strong>
            </div>

          </div>

        </section>


        <div className="settings-footer">
          <span>Cloth Tracer Admin Portal</span>
          <span>© 2026 Mangla Laundry</span>
        </div>

      </main>

    </div>
  );
}

export default Settings;