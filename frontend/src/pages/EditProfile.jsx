import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/EditProfile.css";

function EditProfile() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [laundryNumber, setLaundryNumber] = useState("");
  const [hostel, setHostel] = useState("");

  const [profilePhoto, setProfilePhoto] = useState(null);

  /* =====================================================
     LOAD USER FROM BACKEND
  ===================================================== */

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userId = localStorage.getItem("userId");

        if (!userId) {
          alert("User not found. Please login again.");
          navigate("/student-signin");
          return;
        }

        const response = await fetch(
          `http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/users/${userId}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load profile."
          );
        }

        const user = data.data;

        setName(user.name || "");
        setRollNumber(user.roll_number || "");
        setEmail(user.email || "");
        setPhone(user.phone_number || "");
        setLaundryNumber(
          user.laundry_number !== null &&
            user.laundry_number !== undefined
            ? String(user.laundry_number)
            : ""
        );
        setHostel(user.hostel || "");

      } catch (error) {
        console.error(
          "LOAD PROFILE ERROR:",
          error
        );

        alert(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);


  /* =====================================================
     PROFILE PHOTO
  ===================================================== */

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      setProfilePhoto(
        URL.createObjectURL(file)
      );
    }
  };


  /* =====================================================
     SAVE PROFILE
  ===================================================== */

  const handleSave = async () => {
    if (!name.trim()) {
      alert("Please enter your name.");
      return;
    }

    if (!rollNumber.trim()) {
      alert("Please enter your roll number.");
      return;
    }

    if (!email.trim()) {
      alert("Please enter your email.");
      return;
    }

    if (!phone.trim()) {
      alert("Please enter your phone number.");
      return;
    }

    if (!hostel.trim()) {
      alert("Please select your hostel.");
      return;
    }

    try {
      setSaving(true);

      const userId =
        localStorage.getItem("userId");

      if (!userId) {
        alert(
          "User not found. Please login again."
        );
        return;
      }

      /* -----------------------------------------
         IMPORTANT:
         These names MUST match backend
         ----------------------------------------- */

      const profileData = {
        name: name.trim(),
        roll_number: rollNumber.trim(),
        email: email.trim(),
        laundry_number: laundryNumber || null,
        phone_number: phone.trim(),
        hostel: hostel.trim(),
      };
      console.log(
        "SENDING PROFILE DATA:",
        profileData
      );

      const response = await fetch(
        `http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/users/${userId}`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(
            profileData
          ),
        }
      );

      const data =
        await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
          "Failed to update profile."
        );
      }

      /* -----------------------------------------
         Save local profile data too
         ----------------------------------------- */

      const localProfile = {
        name: name.trim(),
        rollNumber: rollNumber.trim(),
        email: email.trim(),
        phone: phone.trim(),
        laundryNumber,
        hostel: hostel.trim(),
        profilePhoto,
      };

      localStorage.setItem(
        "studentProfile",
        JSON.stringify(localProfile)
      );

      alert(
        "Profile updated successfully!"
      );

      navigate("/student-dashboard");

    } catch (error) {
      console.error(
        "PROFILE UPDATE ERROR:",
        error
      );

      alert(error.message);

    } finally {
      setSaving(false);
    }
  };


  /* =====================================================
     LOADING SCREEN
  ===================================================== */

  if (loading) {
    return (
      <div
        className="edit-profile-page"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          fontSize: "18px",
          color: "#3514b8",
          fontWeight: "600",
        }}
      >
        Loading profile...
      </div>
    );
  }


  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="edit-profile-page">

      {/* ================= HEADER ================= */}

      <header className="edit-profile-header">

        <button
          className="edit-back-button"
          onClick={() =>
            navigate("/student-dashboard")
          }
        >
          ←
        </button>

        <div className="edit-title">
          <h1>Edit Profile</h1>

          <p>
            Update your account information
          </p>
        </div>

        <div className="edit-header-actions">

          <button
            className="edit-notification"
            onClick={() =>
              navigate("/Notifications")
            }
          >
            ♧

            <span>3</span>
          </button>

          <button
            className="edit-profile-icon"
          >
            ●
          </button>

        </div>

      </header>


      {/* ================= MAIN ================= */}

      <main className="edit-profile-content">

        {/* ================= PROFILE PHOTO ================= */}

        <section className="profile-photo-section">

          <div className="profile-photo">

            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt="Profile"
              />
            ) : (
              <div className="default-profile">

                <span>●</span>

                <span className="profile-body">
                  ●
                </span>

              </div>
            )}

            <div className="camera-icon">
              ◉
            </div>

          </div>

          <div className="photo-details">

            <h3>
              Profile Photo
            </h3>

            <p>
              Change your profile picture
            </p>

            <label className="change-photo-button">

              ◎ &nbsp; Change Photo

              <input
                type="file"
                accept="image/*"
                onChange={
                  handlePhotoChange
                }
              />

            </label>

          </div>

        </section>


        {/* ================= FORM ================= */}

        <section className="profile-form">


          {/* FULL NAME */}

          <div className="form-group">

            <label>
              Full Name
            </label>

            <div className="input-wrapper">

              <span className="input-icon">
                ♙
              </span>

              <input
                type="text"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
              />

            </div>

          </div>


          {/* ROLL NUMBER */}

          <div className="form-group">

            <label>
              Roll Number
            </label>

            <div className="input-wrapper">

              <span className="input-icon">
                ♧
              </span>

              <input
                type="text"
                value={rollNumber}
                onChange={(e) =>
                  setRollNumber(
                    e.target.value
                  )
                }
              />

            </div>

          </div>


          {/* EMAIL */}

          <div className="form-group">

            <label>
              Email Address
            </label>

            <div className="input-wrapper">

              <span className="input-icon">
                ✉
              </span>

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }
              />

            </div>

          </div>


          {/* PHONE */}

          <div className="form-group">

            <label>
              Phone Number
            </label>

            <div className="input-wrapper">

              <span className="input-icon">
                ☎
              </span>

              <input
                type="tel"
                value={phone}
                onChange={(e) =>
                  setPhone(
                    e.target.value
                  )
                }
              />

            </div>

          </div>


          {/* LAUNDRY NUMBER */}

          <div className="form-group">

            <label>
              Laundry Number
            </label>

            <div className="input-wrapper locked-input">

              <span className="input-icon">
                ▣
              </span>

              <input
                type="text"
                value={laundryNumber}
                readOnly
              />

              <span className="lock-icon">
                🔒
              </span>

            </div>

            <p className="field-note">
              Laundry number cannot be changed.
            </p>

          </div>


          {/* HOSTEL */}

          <div className="form-group">

            <label>
              Hostel
            </label>

            <div className="input-wrapper">

              <span className="input-icon">
                ▤
              </span>

              <select
                value={hostel}
                onChange={(e) =>
                  setHostel(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select Hostel
                </option>

                <option value="A">
                  A
                </option>

                <option value="B">
                  B
                </option>

                <option value="C">
                  C
                </option>

                <option value="D">
                  D
                </option>

                <option value="E">
                  E
                </option>

                <option value="F">
                  F
                </option>

                <option value="G">
                  G
                </option>

                <option value="H">
                  H
                </option>

                <option value="I">
                  I
                </option>

                <option value="J">
                  J
                </option>

                <option value="K">
                  K
                </option>

                <option value="L">
                  L
                </option>

                <option value="M">
                  M
                </option>

                <option value="N">
                  N
                </option>

                <option value="O">
                  O
                </option>

                <option value="PG1">
                  PG1
                </option>

                <option value="PG2">
                  PG2
                </option>

                <option value="Q">
                  Q
                </option>

                <option value="FRG1">
                  FRG1
                </option>

                <option value="FRG2">
                  FRG2
                </option>

              </select>

            </div>

          </div>


          {/* ================= NOTE ================= */}

          <div className="profile-note">

            <div className="note-icon">
              ⓘ
            </div>

            <p>

              <strong>
                Note:
              </strong>
              &nbsp;

              You can update your name,
              roll number, phone number
              and hostel.

              Laundry number is assigned
              by the admin and cannot be
              changed.

            </p>

          </div>


          {/* ================= BUTTONS ================= */}

          <div className="profile-actions">

            <button
              className="cancel-profile-button"
              onClick={() =>
                navigate(
                  "/student-dashboard"
                )
              }
              disabled={saving}
            >
              Cancel
            </button>

            <button
              className="save-profile-button"
              onClick={handleSave}
              disabled={saving}
            >

              {saving
                ? "Saving..."
                : "▣  Save Changes"}

            </button>

          </div>

        </section>

      </main>


      {/* ================= FOOTER ================= */}

      <footer className="profile-footer">

        🔒 &nbsp;

        Your information is secure
        and will not be shared with
        anyone.

      </footer>

    </div>
  );
}

export default EditProfile;