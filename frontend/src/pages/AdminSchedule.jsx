import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AdminSchedule.css";
import API_URL from "../api";

function AdminSchedule() {
  const navigate = useNavigate();

  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const dayOrder = [
    "MON",
    "TUE",
    "WED",
    "THU",
    "FRI",
    "SAT",
    "SUN",
  ];

  const dayNames = {
    MON: "Monday",
    TUE: "Tuesday",
    WED: "Wednesday",
    THU: "Thursday",
    FRI: "Friday",
    SAT: "Saturday",
    SUN: "Sunday",
  };

  // ==========================================
  // FETCH SCHEDULE
  // ==========================================

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/admin/schedule`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to load schedule."
        );
      }

      setSchedule(data.data || []);

    } catch (error) {
      console.error("SCHEDULE ERROR:", error);
      setError("Unable to load laundry schedule.");
    } finally {
      setLoading(false);
    }
  };


  // ==========================================
  // GET DATE FOR CURRENT WEEK
  // ==========================================

  const getDateForDay = (dayCode) => {
    const today = new Date();

    const currentDay = today.getDay();

    // JS:
    // Sunday = 0
    // Monday = 1
    // ...
    // Saturday = 6

    const mondayOffset =
      currentDay === 0
        ? -6
        : 1 - currentDay;

    const monday = new Date(today);

    monday.setDate(
      today.getDate() + mondayOffset
    );

    const index = dayOrder.indexOf(dayCode);

    const date = new Date(monday);

    date.setDate(
      monday.getDate() + index
    );

    return date;
  };


  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date) => {
    return date.toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };


  // ==========================================
  // CHECK TODAY
  // ==========================================

  const isToday = (date) => {
    const today = new Date();

    return (
      today.getDate() === date.getDate() &&
      today.getMonth() === date.getMonth() &&
      today.getFullYear() === date.getFullYear()
    );
  };


  return (
    <div className="schedule-page">

      {/* ======================================
          SIDEBAR
      ====================================== */}

      <aside className="schedule-sidebar">

        <div className="schedule-brand">

          <div className="hanger-icon">
            ♧
          </div>

          <h2>Mangla</h2>
          <h2>Laundry</h2>

          <p>Admin Portal</p>

        </div>


        <nav className="schedule-nav">

          <button
            onClick={() =>
              navigate("/admin-dashboard")
            }
          >
            🏠 <span>Dashboard</span>
          </button>


          <button
            onClick={() =>
              navigate("/laundry-management")
            }
          >
            🧺 <span>Laundry Management</span>
          </button>


          <button
            onClick={() =>
              navigate("/students")
            }
          >
            👥 <span>Students</span>
          </button>


          <button
            onClick={() =>
              navigate("/hostels")
            }
          >
            🏢 <span>Hostels</span>
          </button>


          <button
            onClick={() =>
              navigate("/admin-complaints")
            }
          >
            💬 <span>Complaints</span>
          </button>


          <button
            onClick={() =>
              navigate("/reports")
            }
          >
            📊 <span>Reports</span>
          </button>


          <button
            onClick={() =>
              navigate("/settings")
            }
          >
            ⚙️ <span>Settings</span>
          </button>

        </nav>


        <button
          className="logout-button"
          onClick={() => {
            localStorage.removeItem("adminId");
            localStorage.removeItem("adminEmail");
            navigate("/admin-login");
          }}
        >
          ⇥ <span>Logout</span>
        </button>


        <div className="schedule-quote">
          Clean Clothes
          <br />
          Brighter
          <br />
          Tomorrow ♡
        </div>

      </aside>


      {/* ======================================
          MAIN
      ====================================== */}

      <main className="schedule-main">

        <header className="schedule-header">

          <button
            className="menu-button"
            onClick={() =>
              navigate("/admin-dashboard")
            }
          >
            ☰
          </button>


          <div className="header-right">

            <span className="notification">
              🔔
            </span>

            <span className="admin-user">
              👤 Admin⌄
            </span>

          </div>

        </header>


        <section className="schedule-content">

          {/* ==================================
              TITLE
          ================================== */}

          <div className="schedule-title">

            <div className="calendar-icon">
              📅
            </div>

            <div>

              <h1>
                Hostel Laundry Schedule
              </h1>

              <p>
                Weekly hostel collection schedule
              </p>

            </div>

          </div>


          {/* ==================================
              ERROR
          ================================== */}

          {error && (
            <div
              style={{
                background: "#fff1f1",
                color: "#b42318",
                padding: "12px 16px",
                borderRadius: "8px",
                marginBottom: "20px",
              }}
            >
              {error}
            </div>
          )}


          {/* ==================================
              LOADING
          ================================== */}

          {loading ? (

            <div
              style={{
                background: "white",
                padding: "50px",
                textAlign: "center",
                borderRadius: "12px",
              }}
            >
              Loading laundry schedule...
            </div>

          ) : (

            <div className="schedule-list">

              {dayOrder.map((dayCode) => {

                const item =
                  schedule.find(
                    (day) =>
                      day.day === dayCode
                  ) || {
                    day: dayCode,
                    name: dayNames[dayCode],
                    hostels: [],
                  };


                const date =
                  getDateForDay(dayCode);

                const today =
                  isToday(date);

                const isOff =
                  item.hostels.length === 0;


                return (

                  <div
                    className={`schedule-card ${
                      today
                        ? "today-schedule-card"
                        : ""
                    }`}
                    key={dayCode}
                  >

                    {/* DAY */}

                    <div className="day-box">

                      <h2>
                        {dayCode}
                      </h2>

                      <p>
                        {formatDate(date)}
                      </p>


                      {today && (
                        <span
                          style={{
                            display: "inline-block",
                            marginTop: "7px",
                            fontSize: "10px",
                            fontWeight: "700",
                            background: "#173f6b",
                            color: "white",
                            padding: "4px 8px",
                            borderRadius: "12px",
                          }}
                        >
                          TODAY
                        </span>
                      )}

                    </div>


                    {/* HOSTELS */}

                    <div className="hostel-details">

                      <div className="hostel-heading">

                        <h2>
                          {item.name}
                        </h2>

                        <span></span>


                        <p>
                          {isOff
                            ? "Laundry Off"
                            : `Total Hostels: ${item.hostels.length}`}
                        </p>

                      </div>


                      {isOff ? (

                        <div
                          style={{
                            padding: "12px 15px",
                            background: "#f5f6f7",
                            borderRadius: "8px",
                            color: "#7c8792",
                            fontSize: "13px",
                            fontWeight: "600",
                          }}
                        >
                          🌿 Laundry services are
                          unavailable on Sunday.
                        </div>

                      ) : (

                        <div className="hostel-list">

                          {item.hostels.map(
                            (hostel) => (

                              <button
                                key={hostel}
                                type="button"
                              >
                                {hostel}
                              </button>

                            )
                          )}

                        </div>

                      )}

                    </div>

                  </div>

                );

              })}

            </div>

          )}


          {/* ==================================
              FOOTER
          ================================== */}

          <footer className="schedule-footer">

            <span>
              © 2026 Mangla Laundry. All rights reserved.
            </span>

            <span>
              Making Laundry Simple
            </span>

          </footer>

        </section>

      </main>

    </div>
  );
}

export default AdminSchedule;