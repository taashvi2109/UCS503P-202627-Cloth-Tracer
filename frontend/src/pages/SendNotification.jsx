import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://https://ucs503p-202627-cloth-tracer-production.up.railway.app ";

function SendNotification() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const [recipientType, setRecipientType] =
    useState("all");

  const [selectedHostel, setSelectedHostel] =
    useState("");

  const [selectedStudent, setSelectedStudent] =
    useState("");

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const [notificationType, setNotificationType] =
    useState("Laundry Reminder");

  const [error, setError] = useState("");

  // ==========================================
  // FETCH STUDENTS
  // ==========================================

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/admin/students`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to load students."
        );
      }

      setStudents(result.data || []);
    } catch (err) {
      console.error(err);
      setError(
        err.message || "Failed to load students."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // HOSTELS
  // ==========================================

  const hostels = [
    ...new Set(
      students
        .map((student) => student.hostel)
        .filter(
          (hostel) =>
            hostel &&
            hostel.trim() !== ""
        )
    ),
  ].sort();

  // ==========================================
  // SEND NOTIFICATION
  // ==========================================

  const handleSend = async () => {
    setError("");

    if (!title.trim()) {
      setError("Please enter notification title.");
      return;
    }

    if (!message.trim()) {
      setError("Please enter notification message.");
      return;
    }

    let selectedStudents = [];

    // ALL STUDENTS
    if (recipientType === "all") {
      selectedStudents = students;
    }

    // HOSTEL
    if (recipientType === "hostel") {
      if (!selectedHostel) {
        setError("Please select a hostel.");
        return;
      }

      selectedStudents = students.filter(
        (student) =>
          student.hostel === selectedHostel
      );
    }

    // INDIVIDUAL STUDENT
    if (recipientType === "student") {
      if (!selectedStudent) {
        setError("Please select a student.");
        return;
      }

      selectedStudents = students.filter(
        (student) =>
          String(student.user_id) ===
          String(selectedStudent)
      );
    }

    if (selectedStudents.length === 0) {
      setError(
        "No students found for the selected option."
      );
      return;
    }

    const confirmed = window.confirm(
      `Send this notification to ${selectedStudents.length} student${
        selectedStudents.length > 1
          ? "s"
          : ""
      }?\n\nTitle: ${title.trim()}\n\nMessage: ${message.trim()}`
    );

    if (!confirmed) return;

    try {
      setSending(true);

      const response = await fetch(
        `${API_URL}/api/admin/notifications`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            user_ids: selectedStudents.map(
              (student) => student.user_id
            ),
            title: title.trim(),
            message: message.trim(),
            notification_type:
              notificationType,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to send notification."
        );
      }

      alert(
        `Notification sent successfully to ${result.count} student${
          result.count > 1 ? "s" : ""
        }.`
      );

      setTitle("");
      setMessage("");
      setSelectedHostel("");
      setSelectedStudent("");
      setRecipientType("all");
    } catch (err) {
      console.error(
        "SEND NOTIFICATION ERROR:",
        err
      );

      setError(
        err.message ||
          "Failed to send notification."
      );
    } finally {
      setSending(false);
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
  // RENDER
  // ==========================================

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#f5f7fb",
        color: "#1f2937",
        fontFamily:
          "Arial, Helvetica, sans-serif",
      }}
    >
      {/* SIDEBAR */}
      <aside
        style={{
          width: "250px",
          minHeight: "100vh",
          background: "#102a43",
          color: "white",
          padding: "28px 18px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            textAlign: "center",
            marginBottom: "35px",
          }}
        >
          <div
            style={{
              fontSize: "34px",
              marginBottom: "8px",
            }}
          >
            👕
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: "20px",
            }}
          >
            Mangla Laundry
          </h2>

          <p
            style={{
              margin: "6px 0 0",
              color: "#b8c7d9",
              fontSize: "13px",
            }}
          >
            Admin Portal
          </p>
        </div>

        <nav
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "7px",
          }}
        >
          <SideButton
            text="🏠 Dashboard"
            onClick={() =>
              navigate("/admin-dashboard")
            }
          />

          <SideButton
            text="🧺 Laundry Management"
            onClick={() =>
              navigate("/laundry-management")
            }
          />

          <SideButton
            text="👥 Students"
            onClick={() =>
              navigate("/students")
            }
          />

          <SideButton
            text="🏢 Hostels"
            onClick={() =>
              navigate("/hostels")
            }
          />

          <SideButton
            text="🔍 Unidentified Clothes"
            onClick={() =>
              navigate("/unidentified-clothes")
            }
          />

          <SideButton
            text="🔔 Notifications"
            active
          />

          <SideButton
            text="💬 Complaints"
            onClick={() =>
              navigate("/admin-complaints")
            }
          />

          <SideButton
            text="📊 View History"
            onClick={() =>
              navigate("/admin-view-history")
            }
          />

          <SideButton
            text="📈 Reports"
            onClick={() =>
              navigate("/reports")
            }
          />

          <SideButton
            text="⚙️ Settings"
            onClick={() =>
              navigate("/settings")
            }
          />
        </nav>

        <div style={{ marginTop: "auto" }}>
          <button
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "13px",
              border: "none",
              borderRadius: "8px",
              background: "transparent",
              color: "#d8e2ed",
              textAlign: "left",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            ⇥ Logout
          </button>

          <p
            style={{
              color: "#8fa8bf",
              fontSize: "13px",
              lineHeight: "1.5",
              textAlign: "center",
              marginTop: "28px",
            }}
          >
            Clean Clothes
            <br />
            Brighter
            <br />
            Tomorrows ♡
          </p>
        </div>
      </aside>

      {/* MAIN */}
      <main
        style={{
          flex: 1,
          padding: "35px 45px",
          boxSizing: "border-box",
        }}
      >
        {/* HEADER */}
        <header
          style={{
            display: "flex",
            justifyContent:
              "space-between",
            alignItems: "center",
            marginBottom: "30px",
          }}
        >
          <div>
            <p
              style={{
                margin: "0 0 7px",
                color: "#718096",
                fontSize: "14px",
              }}
            >
              Dashboard › Notifications
            </p>

            <h1
              style={{
                margin: 0,
                fontSize: "32px",
                color: "#102a43",
              }}
            >
              Send Notification
            </h1>

            <p
              style={{
                marginTop: "8px",
                color: "#718096",
              }}
            >
              Send important updates and
              reminders to students
            </p>
          </div>

          <div
            style={{
              background: "white",
              padding: "12px 18px",
              borderRadius: "10px",
              boxShadow:
                "0 2px 10px rgba(0,0,0,0.06)",
            }}
          >
            👤 Admin
          </div>
        </header>

        {/* FORM CARD */}
        <section
          style={{
            background: "white",
            borderRadius: "14px",
            padding: "30px",
            maxWidth: "900px",
            boxShadow:
              "0 3px 15px rgba(16,42,67,0.08)",
          }}
        >
          <div
            style={{
              marginBottom: "28px",
            }}
          >
            <h2
              style={{
                margin: 0,
                color: "#102a43",
                fontSize: "21px",
              }}
            >
              Notification Details
            </h2>

            <p
              style={{
                color: "#718096",
                marginTop: "7px",
                fontSize: "14px",
              }}
            >
              Choose recipients and compose
              your message.
            </p>
          </div>

          {/* RECIPIENT */}
          <label style={labelStyle}>
            Send To
          </label>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(3, 1fr)",
              gap: "12px",
              marginBottom: "24px",
            }}
          >
            <RecipientButton
              active={
                recipientType === "all"
              }
              title="All Students"
              subtitle={`${students.length} students`}
              onClick={() => {
                setRecipientType("all");
                setSelectedHostel("");
                setSelectedStudent("");
              }}
            />

            <RecipientButton
              active={
                recipientType === "hostel"
              }
              title="By Hostel"
              subtitle="Select hostel"
              onClick={() => {
                setRecipientType("hostel");
                setSelectedStudent("");
              }}
            />

            <RecipientButton
              active={
                recipientType === "student"
              }
              title="Individual"
              subtitle="Select student"
              onClick={() => {
                setRecipientType("student");
                setSelectedHostel("");
              }}
            />
          </div>

          {/* HOSTEL SELECT */}
          {recipientType === "hostel" && (
            <div style={{ marginBottom: "22px" }}>
              <label style={labelStyle}>
                Select Hostel
              </label>

              <select
                value={selectedHostel}
                onChange={(e) =>
                  setSelectedHostel(
                    e.target.value
                  )
                }
                style={inputStyle}
              >
                <option value="">
                  Choose a hostel
                </option>

                {hostels.map((hostel) => (
                  <option
                    key={hostel}
                    value={hostel}
                  >
                    {hostel}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* STUDENT SELECT */}
          {recipientType === "student" && (
            <div style={{ marginBottom: "22px" }}>
              <label style={labelStyle}>
                Select Student
              </label>

              <select
                value={selectedStudent}
                onChange={(e) =>
                  setSelectedStudent(
                    e.target.value
                  )
                }
                style={inputStyle}
              >
                <option value="">
                  Choose a student
                </option>

                {students.map((student) => (
                  <option
                    key={student.user_id}
                    value={student.user_id}
                  >
                    {student.name} —{" "}
                    {student.roll_number}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* TYPE */}
          <div style={{ marginBottom: "22px" }}>
            <label style={labelStyle}>
              Notification Type
            </label>

            <select
              value={notificationType}
              onChange={(e) =>
                setNotificationType(
                  e.target.value
                )
              }
              style={inputStyle}
            >
              <option value="Laundry Reminder">
                Laundry Reminder
              </option>

              <option value="Date Change">
                Date Change
              </option>

              <option value="Laundry Ready">
                Laundry Ready
              </option>
            </select>
          </div>

          {/* TITLE */}
          <div style={{ marginBottom: "22px" }}>
            <label style={labelStyle}>
              Notification Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              placeholder="Enter notification title"
              style={inputStyle}
            />
          </div>

          {/* MESSAGE */}
          <div style={{ marginBottom: "22px" }}>
            <label style={labelStyle}>
              Message
            </label>

            <textarea
              value={message}
              onChange={(e) =>
                setMessage(e.target.value)
              }
              placeholder="Write your notification message..."
              rows="6"
              style={{
                ...inputStyle,
                resize: "vertical",
                minHeight: "130px",
              }}
            />
          </div>

          {/* ERROR */}
          {error && (
            <div
              style={{
                background: "#fff5f5",
                border: "1px solid #fed7d7",
                color: "#c53030",
                padding: "12px 15px",
                borderRadius: "8px",
                marginBottom: "20px",
                fontSize: "14px",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          {/* SEND */}
          <button
            onClick={handleSend}
            disabled={
              sending || loading
            }
            style={{
              width: "100%",
              padding: "15px",
              border: "none",
              borderRadius: "9px",
              background:
                sending || loading
                  ? "#9fb3c8"
                  : "#102a43",
              color: "white",
              fontSize: "16px",
              fontWeight: "600",
              cursor:
                sending || loading
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            {sending
              ? "Sending Notification..."
              : "🔔 Send Notification"}
          </button>
        </section>
      </main>
    </div>
  );
}

// ==========================================
// SIDEBAR BUTTON
// ==========================================

function SideButton({
  text,
  onClick,
  active = false,
}) {
  return (
    <button
      onClick={onClick}
      style={{
        border: "none",
        borderRadius: "8px",
        padding: "12px 14px",
        background: active
          ? "#1f4e79"
          : "transparent",
        color: "white",
        textAlign: "left",
        cursor: "pointer",
        fontSize: "14px",
      }}
    >
      {text}
    </button>
  );
}

// ==========================================
// RECIPIENT BUTTON
// ==========================================

function RecipientButton({
  active,
  title,
  subtitle,
  onClick,
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "16px",
        borderRadius: "10px",
        border: active
          ? "2px solid #1f4e79"
          : "1px solid #d9e2ec",
        background: active
          ? "#f0f6fb"
          : "white",
        cursor: "pointer",
        textAlign: "left",
      }}
    >
      <strong
        style={{
          display: "block",
          color: "#102a43",
          marginBottom: "5px",
        }}
      >
        {title}
      </strong>

      <span
        style={{
          fontSize: "12px",
          color: "#718096",
        }}
      >
        {subtitle}
      </span>
    </button>
  );
}

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  fontSize: "14px",
  fontWeight: "600",
  color: "#334e68",
};

const inputStyle = {
  width: "100%",
  padding: "13px 14px",
  borderRadius: "8px",
  border: "1px solid #d9e2ec",
  outline: "none",
  fontSize: "14px",
  boxSizing: "border-box",
  background: "white",
};

export default SendNotification;