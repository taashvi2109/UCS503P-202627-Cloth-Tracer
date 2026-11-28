import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AdminDashboard.css";
import API_URL from "../api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD DASHBOARD + SCHEDULE
  // ==========================================

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardResponse, scheduleResponse] =
        await Promise.all([
          fetch(`${API_URL}/api/admin/dashboard`),
          fetch(`${API_URL}/api/admin/schedule`),
        ]);

      const dashboardData =
        await dashboardResponse.json();

      const scheduleData =
        await scheduleResponse.json();

      if (
        !dashboardResponse.ok ||
        !dashboardData.success
      ) {
        throw new Error(
          dashboardData.message ||
            "Failed to load dashboard."
        );
      }

      if (
        !scheduleResponse.ok ||
        !scheduleData.success
      ) {
        throw new Error(
          scheduleData.message ||
            "Failed to load schedule."
        );
      }

      // ========================================
      // FIND TODAY'S SCHEDULE
      // ========================================

      const dayCodes = [
        "SUN",
        "MON",
        "TUE",
        "WED",
        "THU",
        "FRI",
        "SAT",
      ];

      const todayCode =
        dayCodes[new Date().getDay()];

      const todaySchedule =
        scheduleData.data.find(
          (day) => day.day === todayCode
        );

      setDashboard({
        ...dashboardData.data,

        today_hostels:
          todaySchedule?.hostels || [],

        today_day:
          todaySchedule?.name || "",

        laundry_off:
          !todaySchedule ||
          todaySchedule.hostels.length === 0,
      });

    } catch (error) {
      console.error(
        "DASHBOARD ERROR:",
        error
      );

      setError(
        "Unable to load dashboard data."
      );

    } finally {
      setLoading(false);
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
  // DATE
  // ==========================================

  const todayDate =
    new Date().toLocaleDateString(
      "en-IN",
      {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );


  // ==========================================
  // RETURN
  // ==========================================

  return (
    <div className="admin-dashboard">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="admin-sidebar">

        <div className="admin-logo">

          <div className="logo-icon">
            ♧
          </div>

          <h2>Mangla</h2>

          <h3>Laundry</h3>

          <p>
            Admin Portal
          </p>

        </div>


        <nav className="admin-nav">

          <button
            type="button"
            className="nav-link active"
            onClick={() =>
              navigate("/admin-dashboard")
            }
          >
            🏠 Dashboard
          </button>


          <button
            type="button"
            className="nav-link"
            onClick={() =>
              navigate("/laundry-management")
            }
          >
            🧺 Laundry Management
          </button>


          <button
            type="button"
            className="nav-link"
            onClick={() =>
              navigate("/students")
            }
          >
            👥 Students
          </button>


          <button
            type="button"
            className="nav-link"
            onClick={() =>
              navigate("/hostels")
            }
          >
            🏢 Hostels
          </button>


          <button
            type="button"
            className="nav-link"
            onClick={() =>
              navigate("/admin-complaints")
            }
          >
            💬 Complaints
          </button>


          <button
            type="button"
            className="nav-link"
            onClick={() =>
              navigate("/reports")
            }
          >
            📊 Reports
          </button>


          <button
            type="button"
            className="nav-link"
            onClick={() =>
              navigate("/settings")
            }
          >
            ⚙ Settings
          </button>

        </nav>


        <button
          type="button"
          className="logout-btn"
          onClick={handleLogout}
        >
          ↪ Logout
        </button>


        <div className="sidebar-footer">
          Clean Clothes.
          <br />
          Brighter Tomorrow. ♡
        </div>

      </aside>


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="admin-main">


        {/* =================================================
            HEADER
        ================================================= */}

        <header className="admin-header">

          <div>

            <h1>
              Good Morning, Admin! 👋
            </h1>

            <p>
              Manage, Track, Resolve.
              A Cleaner Campus Together.
            </p>

          </div>


          <div className="admin-profile">

            <span>
              🔔
            </span>

            <span>
              👤
            </span>

            <b>
              Admin
            </b>

            <span>
              ⌄
            </span>

          </div>

        </header>


        {/* =================================================
            ERROR
        ================================================= */}

        {error && (

          <div
            style={{
              background: "#fff1f1",
              color: "#b42318",
              padding: "12px 16px",
              borderRadius: "8px",
              marginBottom: "18px",
              border: "1px solid #f3cccc",
            }}
          >
            {error}
          </div>

        )}


        {/* =================================================
            WELCOME BANNER
        ================================================= */}

        <section className="welcome-banner">

          <div>

            <h2>
              Clean Campus, Happier Students
            </h2>

            <p>
              Manage every laundry operation
              from one place.
            </p>

          </div>


          <div className="towel-image">
            🧺
          </div>


          <div>

            <h2>
              Save Care.
            </h2>

            <p>
              A Cleaner Tomorrow
            </p>

          </div>

        </section>


        {/* =================================================
            TODAY'S HOSTELS
        ================================================= */}

        <section className="dashboard-card">

          <div className="card-heading">

            <div>

              <h2>
                📅 Today's Hostels
              </h2>

              <p>
                {todayDate}
              </p>

              <p>
                Hostels scheduled for laundry
                collection today
              </p>

            </div>


            <button
              type="button"
              className="schedule-btn"
              onClick={() =>
                navigate("/admin-schedule")
              }
            >
              View Full Schedule →
            </button>

          </div>


          {loading ? (

            <p className="small-text">
              Loading today's schedule...
            </p>

          ) : dashboard?.laundry_off ? (

            <div className="empty-dashboard-message">
              🌿 Laundry services are off today.
            </div>

          ) : dashboard?.today_hostels?.length > 0 ? (

            <>

              <div className="hostel-list">

                {dashboard.today_hostels.map(
                  (hostel) => (

                    <span key={hostel}>
                      {hostel}
                    </span>

                  )
                )}

              </div>


              <p className="small-text">

                Total Hostels Today:{" "}

                <b>
                  {
                    dashboard.today_hostels.length
                  }
                </b>

              </p>

            </>

          ) : (

            <div className="empty-dashboard-message">
              No hostels scheduled today.
            </div>

          )}

        </section>


        {/* =================================================
            QUICK ACTIONS
        ================================================= */}

        <section className="dashboard-card">

          <div className="card-heading">

            <div>

              <h2>
                ⚡ Quick Actions
              </h2>

              <p>
                Manage your daily operations
              </p>

            </div>

          </div>


          <div className="quick-actions">


            <button
              type="button"
              className="action blue"
              onClick={() =>
                navigate("/laundry-management")
              }
            >
              👕 Laundry Submitted
              <span>→</span>
            </button>


            <button
              type="button"
              className="action red"
              onClick={() =>
                navigate("/admin-complaints")
              }
            >
              ⚠ Resolve Complaints
              <span>→</span>
            </button>


            <button
              type="button"
              className="action green"
              onClick={() =>
                navigate("/admin-view-history")
              }
            >
              📄 View History
              <span>→</span>
            </button>


            <button
              type="button"
              className="action purple"
              onClick={() =>
                navigate("/unidentified-clothes")
              }
            >
              🔍 Unidentified Clothes
              <span>→</span>
            </button>


            <button
              type="button"
              className="action yellow"
              onClick={() =>
                navigate("/send-notification")
              }
            >
              📢 Notify Students
              <span>→</span>
            </button>

          </div>

        </section>


        {/* =================================================
            RECENT COMPLAINTS
        ================================================= */}

        <section className="dashboard-card">

          <div className="card-heading">

            <div>

              <h2>
                🔔 Recent Notifications
              </h2>

              <p>
                Latest activity requiring attention
              </p>

            </div>


            <button
              type="button"
              className="view-all-btn"
              onClick={() =>
                navigate("/admin-complaints")
              }
            >
              View All →
            </button>

          </div>


          {loading ? (

            <p className="small-text">
              Loading recent activity...
            </p>

          ) : dashboard?.recent_complaints?.length > 0 ? (

            dashboard.recent_complaints.map(
              (complaint) => (

                <div
                  className="notification"
                  key={
                    complaint.complaint_id
                  }
                >

                  <span className="notification-icon red-icon">
                    ⚠
                  </span>


                  <div>

                    <b>
                      {complaint.status ===
                      "Resolved"
                        ? "Complaint Resolved"
                        : "New Complaint"}
                    </b>

                    <p>
                      {complaint.issue_type}{" "}
                      reported by{" "}
                      {complaint.name}
                    </p>

                  </div>


                  <small>

                    {new Date(
                      complaint.created_at
                    ).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                      }
                    )}

                  </small>

                </div>

              )
            )

          ) : (

            <div className="empty-dashboard-message">
              No recent complaints.
            </div>

          )}

        </section>


        {/* =================================================
            FOOTER
        ================================================= */}

        <footer className="admin-footer">

          <p>
            🌿 “Clean clothes. Brighter tomorrow.”
          </p>

          <small>
            © 2026 Mangla Laundry.
            All rights reserved.
          </small>

        </footer>

      </main>

    </div>
  );
}

export default AdminDashboard;