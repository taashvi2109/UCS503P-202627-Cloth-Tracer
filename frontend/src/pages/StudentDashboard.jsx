import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import API_URL from "../api";
import "../styles/StudentDashboard.css";


function StudentDashboard() {

  const navigate = useNavigate();

  // ==========================================
  // STUDENT DATA FROM SQL
  // ==========================================

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [laundryRecords, setLaundryRecords] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [notifications, setNotifications] = useState([]);


  // ==========================================
  // FETCH STUDENT FROM BACKEND / MYSQL
  // ==========================================

  useEffect(() => {

    const fetchStudent = async () => {

      // userId was saved after student signup
      const userId = localStorage.getItem("userId");


      // No user ID means user is not logged in
      if (!userId) {

        alert(
          "Student login information not found. Please login again."
        );

        navigate("/student-signin");

        return;
      }


      try {

        const response = await fetch(
          `${API_URL}/api/users/${userId}`
        );


        const data = await response.json();


        console.log(
          "Student data received from SQL:",
          data
        );


        if (!response.ok || !data.success) {

          throw new Error(
            data.message ||
            "Unable to fetch student details."
          );

        }


        // Save SQL student data in React state
        setStudent(data.data);

        // Fetch student's laundry records, complaints and notifications
        // from MySQL through the existing backend APIs.
        const [laundryResponse, complaintsResponse, notificationsResponse] =
          await Promise.all([
            fetch(`${API_URL}/api/laundry/${userId}`),
            fetch(`${API_URL}/api/complaints/${userId}`),
            fetch(`${API_URL}/api/notifications/${userId}`),
          ]);

        const [laundryData, complaintsData, notificationsData] =
          await Promise.all([
            laundryResponse.json(),
            complaintsResponse.json(),
            notificationsResponse.json(),
          ]);

        if (laundryData.success) {
          setLaundryRecords(laundryData.data || []);
        }

        if (complaintsData.success) {
          setComplaints(complaintsData.data || []);
        }

        if (notificationsData.success) {
          setNotifications(notificationsData.data || []);
        }

        console.log("Laundry records:", laundryData);
        console.log("Complaints:", complaintsData);
        console.log("Notifications:", notificationsData);

      }

      catch (error) {

        console.error(
          "Student Dashboard Error:",
          error
        );


        alert(
          "Unable to load student details from database."
        );

      }

      finally {

        setLoading(false);

      }

    };


    fetchStudent();

  }, [navigate]);


  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {

    return (

      <div
        className="dashboard-page"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >

        <h2>
          Loading student details...
        </h2>

      </div>

    );

  }


  // ==========================================
  // NO STUDENT DATA
  // ==========================================

  if (!student) {

    return null;

  }


  // ==========================================
  // DATA COMING FROM SQL
  // ==========================================

  const studentName =
    student.name || "Student";

  const hostelName =
    student.hostel || "Hostel";


  // ==========================================
  // SIGN OUT
  // ==========================================

  const handleSignOut = async () => {

    try {

      // Firebase sign out
      await signOut(auth);


      // Clear login information
      localStorage.removeItem("firebaseUid");

      localStorage.removeItem("userId");

      localStorage.removeItem("studentProfile");

      localStorage.removeItem(
        "studentProfileCompleted"
      );

      localStorage.removeItem(
        "pendingStudentEmail"
      );

      localStorage.removeItem(
        "studentEmail"
      );


      // Go back to login
      navigate("/student-signin");

    }

    catch (error) {

      console.error(
        "Sign out error:",
        error
      );

      alert(
        "Unable to sign out. Please try again."
      );

    }

  };


  return (

    <div className="dashboard-page">


      {/* ==========================================
          HEADER
      ========================================== */}

      <header className="dashboard-header">


        {/* BRAND */}

        <div className="dashboard-brand">

          <div className="dashboard-logo">

            <div className="shirt-icon">
              👕
            </div>

          </div>


          <div className="dashboard-brand-text">

            <h1>
              CLOTH TRACER
            </h1>

            <p>
              Track. Submit. Relax.
            </p>

          </div>

        </div>


        {/* RIGHT SIDE BUTTONS */}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >


          {/* PROFILE */}

          <button
            className="profile-top-button"
            onClick={() =>
              navigate("/edit-profile")
            }
          >

            <span className="profile-person">
              👤
            </span>

          </button>


          {/* SIGN OUT */}

          <button
            onClick={handleSignOut}
            title="Sign Out"
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              fontSize: "22px",
              padding: "8px",
            }}
          >

            🚪

          </button>


        </div>

      </header>


      {/* ==========================================
          MAIN CONTENT
      ========================================== */}

      <main className="dashboard-content">


        {/* ==========================================
            WELCOME
        ========================================== */}

        <section className="welcome-section">

          <p className="hello-text">
            Hello,
          </p>


          {/* DYNAMIC NAME FROM SQL */}

          <h2>
            {studentName}
          </h2>


          {/* DYNAMIC HOSTEL FROM SQL */}

          <div className="hostel-pill">

            <span>
              ⌂
            </span>

            {hostelName}

          </div>

        </section>


        {/* ==========================================
            UPCOMING LAUNDRY DAYS
        ========================================== */}

        <section className="upcoming-card">


          <div className="upcoming-heading">

            <div className="calendar-icon">
              📅
            </div>


            <h3>
              Upcoming Laundry Days
            </h3>

          </div>


          <div className="laundry-days">


            <div className="laundry-day">

              <strong>
                MON
              </strong>

              <span>
                Mangla
              </span>

              <span>
                Laundry
              </span>

            </div>


            <div className="laundry-day">

              <strong>
                WED
              </strong>

              <span>
                Mangla
              </span>

              <span>
                Laundry
              </span>

            </div>


            <div className="laundry-day">

              <strong>
                FRI
              </strong>

              <span>
                Mangla
              </span>

              <span>
                Laundry
              </span>

            </div>


            <div className="laundry-day">

              <strong>
                SUN
              </strong>

              <span>
                Mangla
              </span>

              <span>
                Laundry
              </span>

            </div>


          </div>


          {/* SUBMISSION NOTE */}

          <div className="submission-note">

            <span className="info-icon">
              i
            </span>


            <p>
              Please submit your laundry on
              the scheduled day.
            </p>


            <div className="basket-decoration">
              🧺
            </div>

          </div>


        </section>


        {/* ==========================================
            QUICK ACTIONS
        ========================================== */}

        <section className="quick-actions-section">


          <h3 className="section-title">
            Quick Actions
          </h3>


          <div className="title-underline"></div>


          <div className="action-grid">


            {/* SUBMIT LAUNDRY */}

            <button
              className="action-card purple-card"
              onClick={() =>
                navigate("/submit-laundry")
              }
            >

              <div className="action-icon purple-icon">
                🧺
              </div>


              <div className="action-content">

                <h4>
                  Submit Laundry
                </h4>

                <p>
                  Submit your laundry
                  <br />
                  and get digital receipt
                </p>

              </div>


              <span className="action-arrow">
                →
              </span>

            </button>


            {/* VIEW HISTORY */}

            <button
              className="action-card green-card"
              onClick={() =>
                navigate("/view-history")
              }
            >

              <div className="action-icon green-icon">
                📋
              </div>


              <div className="action-content">

                <h4>
                  View History
                </h4>

                <p>
                  View your past laundry
                  <br />
                  submissions
                </p>

              </div>


              <span className="action-arrow">
                →
              </span>

            </button>


            {/* RAISE COMPLAINT */}

            <button
              className="action-card orange-card"
              onClick={() =>
                navigate("/raise-complaint")
              }
            >

              <div className="action-icon orange-icon">
                !
              </div>


              <div className="action-content">

                <h4>
                  Raise Complaints
                </h4>

                <p>
                  Report missing or
                  <br />
                  damaged items
                </p>

              </div>


              <span className="action-arrow">
                →
              </span>

            </button>


            {/* VIEW COMPLAINT */}

            <button
              className="action-card blue-card"
              onClick={() =>
                navigate("/view-complaints")
              }
            >

              <div className="action-icon blue-icon">
                🧾
              </div>


              <div className="action-content">

                <h4>
                  View Complaint
                </h4>

                <p>
                  View and download
                  <br />
                  your receipts
                </p>

              </div>


              <span className="action-arrow">
                →
              </span>

            </button>


          </div>

        </section>


        {/* ==========================================
            RECENT NOTIFICATIONS
        ========================================== */}

        <section className="notifications-card">


          <div className="notification-header">

            <h3>
              Recent Notifications
            </h3>


            <button
              onClick={() =>
                navigate("/notifications")
              }
            >
              View All
            </button>

          </div>


          {/* NOTIFICATIONS FROM DATABASE */}

          {notifications.length === 0 ? (

            <div className="notification-item">
              <div className="notification-icon purple-notification">
                🔔
              </div>

              <div className="notification-text">
                <p>No notifications yet.</p>
              </div>
            </div>

          ) : (

            notifications.slice(0, 3).map((notification, index) => (

              <div className="notification-item" key={notification.notification_id || index}>

                <div className="notification-icon purple-notification">
                  🔔
                </div>

                <div className="notification-text">
                  <p>
                    {notification.message ||
                      notification.title ||
                      notification.description ||
                      "You have a new notification."}
                  </p>
                </div>

                <span className="notification-time">
                  {notification.created_at
                    ? new Date(notification.created_at).toLocaleDateString()
                    : ""}
                </span>

              </div>

            ))

          )}

        </section>


      </main>


      {/* ==========================================
          BOTTOM NAVIGATION
      ========================================== */}

      <nav className="bottom-navigation">


        {/* HOME */}

        <button
          className="bottom-nav-item active-nav"
          onClick={() =>
            navigate("/student-dashboard")
          }
        >

          <span className="bottom-icon">
            ⌂
          </span>

          <span>
            Home
          </span>

        </button>


        {/* HISTORY */}

        <button
          className="bottom-nav-item"
          onClick={() =>
            navigate("/view-history")
          }
        >

          <span className="bottom-icon">
            📋
          </span>

          <span>
            History
          </span>

        </button>


        {/* PLUS / SUBMIT */}

        <button
          className="plus-button"
          onClick={() =>
            navigate("/submit-laundry")
          }
        >
          +
        </button>


        {/* NOTIFICATIONS */}

        <button
          className="bottom-nav-item notification-nav"
          onClick={() =>
            navigate("/notifications")
          }
        >

          <span className="bottom-icon">
            🔔
          </span>


          <span className="notification-badge">
            {notifications.length}
          </span>


          <span>
            Notifications
          </span>

        </button>


        {/* PROFILE */}

        <button
          className="bottom-nav-item"
          onClick={() =>
            navigate("/edit-profile")
          }
        >

          <span className="bottom-icon">
            👤
          </span>


          <span>
            Profile
          </span>

        </button>


      </nav>


    </div>

  );

}


export default StudentDashboard;