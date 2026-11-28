import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import API_URL from "../api";
import "../styles/StudentDetails.css";


function StudentDetails() {

  const navigate = useNavigate();


  // ==========================================
  // CURRENT FIREBASE USER
  // ==========================================

  const firebaseUser = auth.currentUser;


  // Firebase se email
  const pendingEmail =
    firebaseUser?.email ||
    localStorage.getItem("pendingStudentEmail") ||
    "";


  // ==========================================
  // FORM DATA
  // ==========================================

  const [formData, setFormData] = useState({

    fullName: "",

    rollNumber: "",

    email: pendingEmail,

    phoneNumber: "",

    laundryNumber: "",

    hostel: "",

  });


  const [loading, setLoading] = useState(false);


  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================

  const handleChange = (e) => {

    const { name, value } = e.target;


    setFormData((previousData) => ({

      ...previousData,

      [name]: value,

    }));

  };


  // ==========================================
  // SAVE STUDENT DETAILS
  // ==========================================

  const handleSubmit = async (e) => {

    e.preventDefault();


    // ==========================================
    // CHECK FIREBASE LOGIN
    // ==========================================

    const currentUser = auth.currentUser;


    if (!currentUser) {

      alert(
        "Firebase login information not found. Please login again."
      );

      navigate("/student-login");

      return;

    }


    // ==========================================
    // FIREBASE DETAILS
    // ==========================================

    const firebaseUid =
      currentUser.uid;


    const firebaseEmail =
      currentUser.email || "";


    // ==========================================
    // VALIDATION
    // ==========================================

    if (
      !formData.fullName.trim() ||
      !formData.rollNumber.trim() ||
      !formData.email.trim() ||
      !formData.phoneNumber.trim() ||
      !formData.laundryNumber.trim() ||
      !formData.hostel
    ) {

      alert(
        "Please fill all the details."
      );

      return;

    }


    // ==========================================
    // THAPAR EMAIL CHECK
    // ==========================================

    if (
      !formData.email
        .toLowerCase()
        .endsWith("@thapar.edu")
    ) {

      alert(
        "Only @thapar.edu email is allowed."
      );

      return;

    }


    // ==========================================
    // EMAIL MUST MATCH FIREBASE EMAIL
    // ==========================================

    if (
      firebaseEmail &&
      formData.email.toLowerCase() !==
        firebaseEmail.toLowerCase()
    ) {

      alert(
        "The email does not match your Firebase login."
      );

      return;

    }


    // ==========================================
    // START SAVING
    // ==========================================

    try {

      setLoading(true);


      console.log(
        "================================="
      );

      console.log(
        "Saving student details..."
      );

      console.log(
        "Firebase UID:",
        firebaseUid
      );

      console.log(
        "Email:",
        formData.email
      );


      // ==========================================
      // SEND DATA TO NODE BACKEND
      // ==========================================

      const response = await fetch(
        `${API_URL}/api/users`,
        {

          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({

            firebase_uid:
              firebaseUid,

            name:
              formData.fullName.trim(),

            email:
              formData.email.trim(),

            roll_number:
              formData.rollNumber.trim(),

            laundry_number:
              formData.laundryNumber.trim(),

            phone_number:
              formData.phoneNumber.trim(),

            hostel:
              formData.hostel,

          }),

        }
      );


      // ==========================================
      // READ BACKEND RESPONSE
      // ==========================================

      const data =
        await response.json();


      console.log(
        "Backend response:",
        data
      );


      // ==========================================
      // BACKEND ERROR
      // ==========================================

      if (!response.ok) {

        alert(
          data.message ||
          "Unable to save student details."
        );

        return;

      }


      // ==========================================
      // SAVE SQL USER ID
      // ==========================================

      /*
        Backend response:

        {
          success: true,
          data: {
            user_id: 4,
            firebase_uid: "...",
            name: "...",
            email: "...",
            ...
          }
        }

        Therefore user_id is:
        data.data.user_id
      */

      if (
        data.data &&
        data.data.user_id
      ) {

        localStorage.setItem(
          "userId",
          data.data.user_id.toString()
        );


        console.log(
          "SQL User ID saved:",
          data.data.user_id
        );

      }


      // ==========================================
      // SAVE PROFILE LOCALLY
      // ==========================================

      localStorage.setItem(
        "studentProfile",
        JSON.stringify(
          data.data
        )
      );


      localStorage.setItem(
        "studentProfileCompleted",
        "true"
      );


      // ==========================================
      // REMOVE TEMPORARY EMAIL
      // ==========================================

      localStorage.removeItem(
        "pendingStudentEmail"
      );


      // ==========================================
      // SUCCESS
      // ==========================================

      console.log(
        "Student profile saved successfully!"
      );


      alert(
        "Profile saved successfully!"
      );


      // ==========================================
      // GO TO DASHBOARD
      // ==========================================

      navigate(
        "/student-dashboard"
      );

    }


    catch (error) {

      console.error(
        "Save Student Error:",
        error
      );


      alert(
        "Unable to connect to backend. Make sure the backend server is running on port 5000."
      );

    }


    finally {

      setLoading(false);

    }

  };


  // ==========================================
  // PAGE
  // ==========================================

  return (

    <div className="student-details-page">


      {/* ==========================================
          LEFT BRAND SECTION
      ========================================== */}

      <div className="student-brand-section">


        <div className="student-brand-logo">
          👕
        </div>


        <h1>

          CLOTH <span>TRACER</span>

        </h1>


        <p className="student-tagline">

          TRACK. TRUST. TAKE BACK.

        </p>


        <div className="student-brand-line"></div>


        <p className="student-brand-description">

          Because your clothes deserve care &amp; clarity.

        </p>


      </div>


      {/* ==========================================
          RIGHT FORM CARD
      ========================================== */}

      <div className="student-details-card">


        <h2>
          Enter Your Details
        </h2>


        <p className="student-details-subtitle">

          Complete your profile to get started

        </p>


        {/* ==========================================
            FORM
        ========================================== */}

        <form
          className="student-form"
          onSubmit={handleSubmit}
        >


          {/* ==========================================
              FULL NAME
          ========================================== */}

          <div className="form-group">


            <label className="form-label">

              Full Name{" "}

              <span className="required">
                *
              </span>

            </label>


            <div className="input-wrapper">


              <span className="input-icon">
                ♙
              </span>


              <input
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
              />


            </div>


          </div>


          {/* ==========================================
              ROLL NUMBER + EMAIL
          ========================================== */}

          <div className="form-row">


            {/* ROLL NUMBER */}

            <div className="form-group">


              <label className="form-label">

                Roll Number{" "}

                <span className="required">
                  *
                </span>

              </label>


              <div className="input-wrapper">


                <span className="input-icon">
                  ▣
                </span>


                <input
                  type="text"
                  name="rollNumber"
                  placeholder="Enter roll number"
                  value={formData.rollNumber}
                  onChange={handleChange}
                />


              </div>


            </div>


            {/* EMAIL */}

            <div className="form-group">


              <label className="form-label">

                Thapar Email{" "}

                <span className="required">
                  *
                </span>

              </label>


              <div className="input-wrapper">


                <span className="input-icon">
                  ✉
                </span>


                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  readOnly
                  title="Email verified through Thapar authentication"
                />


              </div>


            </div>


          </div>


          {/* ==========================================
              PHONE + LAUNDRY NUMBER
          ========================================== */}

          <div className="form-row">


            {/* PHONE */}

            <div className="form-group">


              <label className="form-label">

                Phone Number{" "}

                <span className="required">
                  *
                </span>

              </label>


              <div className="input-wrapper">


                <span className="input-icon">
                  ☎
                </span>


                <input
                  type="tel"
                  name="phoneNumber"
                  placeholder="Enter phone number"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                />


              </div>


            </div>


            {/* LAUNDRY NUMBER */}

            <div className="form-group">


              <label className="form-label">

                Laundry Number{" "}

                <span className="required">
                  *
                </span>

              </label>


              <div className="input-wrapper">


                <span className="input-icon">
                  ▣
                </span>


                <input
                  type="text"
                  name="laundryNumber"
                  placeholder="Enter laundry number"
                  value={formData.laundryNumber}
                  onChange={handleChange}
                />


              </div>


            </div>


          </div>


          {/* ==========================================
              HOSTEL
          ========================================== */}

          <div className="form-group">


            <label className="form-label">

              Hostel{" "}

              <span className="required">
                *
              </span>

            </label>


            <div className="input-wrapper hostel-wrapper">


              <span className="input-icon">
                ⌂
              </span>


              <select
                name="hostel"
                value={formData.hostel}
                onChange={handleChange}
              >


                <option value="">
                  Select hostel
                </option>


                <option value="PG1">
                  PG1
                </option>


                <option value="PG2">
                  PG2
                </option>


                <option value="N">
                  N
                </option>


              </select>


              <span className="hostel-arrow">
                ▾
              </span>


            </div>


          </div>


          {/* ==========================================
              SAVE BUTTON
          ========================================== */}

          <button
            type="submit"
            className="save-button"
            disabled={loading}
          >


            <span>

              {loading
                ? "Saving..."
                : "Save & Continue"}

            </span>


            {!loading && (

              <span className="save-arrow">
                →
              </span>

            )}


          </button>


        </form>


        {/* ==========================================
            LOGIN
        ========================================== */}

        <p className="existing-account">

          Already have an account?


          <button
            type="button"
            onClick={() =>
              navigate("/student-login")
            }
          >

            Login

          </button>


        </p>


      </div>


    </div>

  );

}


export default StudentDetails;