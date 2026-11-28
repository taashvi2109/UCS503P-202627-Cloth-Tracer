import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/SubmitLaundry.css";

function SubmitLaundry() {
  const navigate = useNavigate();

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // ======================================================
  // CLOTHING CATEGORIES
  // ======================================================

  const clothes = [
    { name: "Jeans", icon: "👖", key: "jeans" },
    { name: "Pant", icon: "👖", key: "pant" },
    { name: "Pyjama", icon: "🥼", key: "pyjama" },
    { name: "T-Shirt", icon: "👕", key: "tshirt" },
    { name: "Shirt", icon: "👔", key: "shirt" },
    { name: "Kurta / Salwar", icon: "👚", key: "kurta_salwar" },
    { name: "Skirt", icon: "🩳", key: "skirt" },
    { name: "Dupatta", icon: "🧣", key: "dupatta" },
    { name: "Bed Sheet", icon: "🛏️", key: "bedsheet" },
    { name: "Pillow Cover", icon: "🛏️", key: "pillow_cover" },
    { name: "Towel / H-Towel", icon: "🧻", key: "towel" },
    { name: "Turban", icon: "🧢", key: "turban" },
    { name: "Upper Hood", icon: "🧥", key: "upper_hood" },
  ];

  // ======================================================
  // INITIAL COUNTS
  // ======================================================

  const initialCounts = Object.fromEntries(
    clothes.map((cloth) => [cloth.key, 0])
  );

  // ======================================================
  // STATES
  // ======================================================

  const [slipNumber, setSlipNumber] = useState(
    localStorage.getItem("currentLaundrySlipNumber") || ""
  );

  const [photos, setPhotos] = useState([]);

  const [counts, setCounts] = useState(initialCounts);

  const [submitting, setSubmitting] = useState(false);

  // ======================================================
  // CLEANUP PHOTO PREVIEW URLS
  // ======================================================

  useEffect(() => {
    return () => {
      photos.forEach((photo) => {
        URL.revokeObjectURL(photo.previewUrl);
      });
    };
  }, [photos]);

  // ======================================================
  // TOTAL CLOTHES
  // ======================================================

  const totalClothes = useMemo(
    () =>
      Object.values(counts).reduce(
        (sum, value) => sum + value,
        0
      ),
    [counts]
  );

  const remainingClothes = Math.max(
    0,
    10 - totalClothes
  );

  // ======================================================
  // HANDLE FILES
  // ======================================================

  const handleFiles = (fileList) => {
    const selectedFiles = Array.from(fileList || []).filter(
      (file) => file.type.startsWith("image/")
    );

    if (selectedFiles.length === 0) {
      return;
    }

    setPhotos((previous) => {
      const available = 10 - previous.length;

      if (available <= 0) {
        alert("You can upload a maximum of 10 photos.");
        return previous;
      }

      const filesToAdd = selectedFiles.slice(
        0,
        available
      );

      if (selectedFiles.length > available) {
        alert("You can upload a maximum of 10 photos.");
      }

      return [
        ...previous,

        ...filesToAdd.map((file) => ({
          id: `${file.name}-${file.lastModified}-${Math.random()}`,

          file,

          previewUrl:
            URL.createObjectURL(file),
        })),
      ];
    });
  };

  // ======================================================
  // FILE INPUT CHANGE
  // ======================================================

  const handleUploadChange = (event) => {
    handleFiles(event.target.files);

    // Allows selecting the same file again
    event.target.value = "";
  };

  // ======================================================
  // REMOVE PHOTO
  // ======================================================

  const removePhoto = (id) => {
    setPhotos((previous) => {
      const photo = previous.find(
        (item) => item.id === id
      );

      if (photo) {
        URL.revokeObjectURL(photo.previewUrl);
      }

      return previous.filter(
        (item) => item.id !== id
      );
    });
  };

  // ======================================================
  // CLEAR ALL PHOTOS
  // ======================================================

  const clearPhotos = () => {
    photos.forEach((photo) => {
      URL.revokeObjectURL(photo.previewUrl);
    });

    setPhotos([]);
  };

  // ======================================================
  // CHANGE CLOTHING COUNT
  // ======================================================

  const changeCount = (key, amount) => {
    setCounts((previous) => {
      const current = previous[key];

      if (
        amount > 0 &&
        totalClothes >= 10
      ) {
        alert(
          "You can submit a maximum of 10 clothes."
        );

        return previous;
      }

      return {
        ...previous,

        [key]: Math.max(
          0,
          current + amount
        ),
      };
    });
  };

  // ======================================================
  // SELECTED CLOTHES
  // ======================================================

  const selectedClothes = clothes.filter(
    (cloth) => counts[cloth.key] > 0
  );

  // ======================================================
  // CONFIRM & SUBMIT LAUNDRY
  // ======================================================

  const handleConfirmSubmission = async () => {
    // ----------------------------------------------------
    // BASIC VALIDATION
    // ----------------------------------------------------

    if (!slipNumber.trim()) {
      alert(
        "Please enter your laundry slip number before submitting."
      );

      return;
    }

    if (photos.length === 0) {
      alert(
        "Please upload at least one laundry photo."
      );

      return;
    }

    if (totalClothes === 0) {
      alert(
        "Please add the number of clothes."
      );

      return;
    }

    if (photos.length !== totalClothes) {
      alert(
        `You uploaded ${photos.length} photo(s), but selected ${totalClothes} clothes. Please keep the number of photos and clothes the same.`
      );

      return;
    }

    // ----------------------------------------------------
    // SUMMARY
    // ----------------------------------------------------

    const summary = selectedClothes
      .map(
        (cloth) =>
          `${cloth.name} × ${counts[cloth.key]}`
      )
      .join("\n");

    // ----------------------------------------------------
    // FINAL CONFIRMATION
    // ----------------------------------------------------

    const confirmed = window.confirm(
      `Confirm your laundry submission?\n\n` +
        `Laundry Slip No.: ${slipNumber}\n\n` +
        `${summary}\n\n` +
        `Photos: ${photos.length}\n` +
        `Total Clothes: ${totalClothes}\n\n` +
        `Do you want to submit your laundry?`
    );

    if (!confirmed) {
      return;
    }

    setSubmitting(true);

    try {
      // ==================================================
      // GET LOGGED-IN STUDENT ID
      // ==================================================

      const studentId =
        localStorage.getItem("userId");

      if (!studentId) {
        alert(
          "Student information not found. Please login again."
        );

        setSubmitting(false);

        return;
      }

      console.log(
        "Submitting laundry for student:",
        studentId
      );

      // ==================================================
      // CREATE FORMDATA
      // ==================================================

      const formData = new FormData();

      // Student ID
      formData.append(
        "student_id",
        studentId
      );

      // Laundry slip number
      formData.append(
        "slip_number",
        slipNumber.trim()
      );

      // Clothing quantities
      formData.append(
        "quantities",
        JSON.stringify(counts)
      );

      // ==================================================
      // ADD ALL PHOTOS
      // ==================================================

      photos.forEach((photo) => {
        formData.append(
          "photos",
          photo.file
        );
      });

      console.log(
        "Photos being uploaded:",
        photos.length
      );

      console.log(
        "Clothing quantities:",
        counts
      );

      // ==================================================
      // SEND TO BACKEND
      // ==================================================

      const response = await fetch(
        "http://https://ucs503p-202627-cloth-tracer-production.up.railway.app /api/laundry/submit",
        {
          method: "POST",
          body: formData,
        }
      );

      // ==================================================
      // READ BACKEND RESPONSE
      // ==================================================

      const result = await response.json();

      console.log(
        "Backend response:",
        result
      );

      // ==================================================
      // CHECK RESPONSE
      // ==================================================

      if (
        !response.ok ||
        !result.success
      ) {
        throw new Error(
          result.message ||
            "Laundry submission failed."
        );
      }

      // ==================================================
      // CREATE RECEIPT DATA
      // ==================================================

      const now = new Date();

      const studentProfile =
        JSON.parse(
          localStorage.getItem(
            "studentProfile"
          ) || "{}"
        );

      const receiptData = {
        receiptNumber:
          "CT-" + Date.now(),

        name:
          studentProfile?.name ||
          studentProfile?.fullName ||
          localStorage.getItem(
            "studentName"
          ) ||
          "Student",

        rollNumber:
          studentProfile?.roll_number ||
          studentProfile?.rollNumber ||
          "N/A",

        laundryNumber:
          studentProfile?.laundry_number ||
          studentProfile?.laundryNumber ||
          "N/A",

        hostel:
          studentProfile?.hostel ||
          "N/A",

        email:
          studentProfile?.email ||
          "N/A",

        slipNumber:
          slipNumber.trim(),

        date:
          now.toLocaleDateString(),

        time:
          now.toLocaleTimeString(),

        totalItems:
          totalClothes,

        items:
          selectedClothes.map(
            (cloth) => ({
              name: cloth.name,

              quantity:
                counts[cloth.key],
            })
          ),

        // Database record ID
        recordId:
          result.data?.record_id,

        // Cloudinary image URLs
        imageUrls:
          result.data?.image_urls || [],
      };

      // ==================================================
      // SAVE LOCAL RECEIPT INFORMATION
      // ==================================================

      localStorage.setItem(
        "submittedLaundryTotal",
        totalClothes.toString()
      );

      localStorage.setItem(
        "submittedLaundrySlip",
        slipNumber.trim()
      );

      localStorage.setItem(
        "latestLaundryReceipt",
        JSON.stringify(receiptData)
      );

      // ==================================================
      // SAVE PHOTO INFORMATION LOCALLY
      // ==================================================
      // Actual photos are already uploaded to Cloudinary.
      // We only keep basic information locally.

      localStorage.setItem(
        "submittedLaundryPhotos",
        JSON.stringify(
          photos.map((photo) => ({
            name: photo.file.name,
            type: photo.file.type,
          }))
        )
      );

      // ==================================================
      // SUCCESS MESSAGE
      // ==================================================

      alert(
        "Laundry submitted successfully! 🎉"
      );

      // ==================================================
      // GO TO DIGITAL RECEIPT
      // ==================================================

      navigate(
        "/digital-receipt",
        {
          state: {
            receipt: receiptData,
          },
        }
      );

    } catch (error) {
      // ==================================================
      // ERROR HANDLING
      // ==================================================

      console.error(
        "Laundry submission error:",
        error
      );

      alert(
        error.message ||
          "Something went wrong while submitting your laundry."
      );

    } finally {
      // ==================================================
      // STOP SUBMITTING STATE
      // ==================================================

      setSubmitting(false);
    }
  };

  // ======================================================
  // UI
  // ======================================================

  return (
    <div className="submit-laundry-page">

      {/* ==================================================
          HEADER
      ================================================== */}

      <header className="submit-header">

        <button
          className="back-button"
          onClick={() =>
            navigate(
              "/student-dashboard"
            )
          }
        >
          ←
        </button>

        <div className="submit-title">
          <h1>Submit Laundry</h1>

          <p>
            Track. Submit. Relax.
          </p>
        </div>

        <div className="header-actions">

          <button
            className="notification-button"
            onClick={() =>
              navigate(
                "/notifications"
              )
            }
            title="Notifications"
          >
            ♧

            <span className="notification-count">
              3
            </span>
          </button>

          <button
            className="profile-button"
            onClick={() =>
              navigate(
                "/edit-profile"
              )
            }
            title="Profile"
          >
            ●
          </button>

        </div>

      </header>

      {/* ==================================================
          MAIN CONTENT
      ================================================== */}

      <main className="submit-content">

        {/* ==================================================
            SLIP NUMBER
        ================================================== */}

        <section className="slip-card">

          <div className="section-heading">

            <div className="heading-icon">
              ▤
            </div>

            <h2>
              Laundry Slip Number
            </h2>

          </div>

          <input
            type="text"
            className="slip-input"
            placeholder="Enter laundry slip number"
            value={slipNumber}
            onChange={(event) => {

              const value =
                event.target.value;

              setSlipNumber(value);

              localStorage.setItem(
                "currentLaundrySlipNumber",
                value
              );

            }}
          />

          <p className="info-text">
            <span>ⓘ</span>

            Slip number is required to
            enable final submission.

          </p>

        </section>

        {/* ==================================================
            PHOTO UPLOAD
        ================================================== */}

        <section className="clothes-card">

          <div className="clothes-heading">

            <div className="heading-icon basket-icon">
              📷
            </div>

            <div>

              <h2>
                Upload Laundry Photos
              </h2>

              <p>
                Upload all your laundry
                photos together.
              </p>

            </div>

          </div>

          {/* ==================================================
              UPLOAD BUTTONS
          ================================================== */}

          <div className="upload-actions">

            {/* CAMERA */}

            <button
              type="button"
              className="upload-option camera-option"
              onClick={() =>
                cameraInputRef.current?.click()
              }
            >

              <span className="upload-option-icon">
                📷
              </span>

              <span>

                <strong>
                  Take Photos
                </strong>

                <small>
                  Use camera
                </small>

              </span>

            </button>

            {/* UPLOAD */}

            <button
              type="button"
              className="upload-option"
              onClick={() =>
                fileInputRef.current?.click()
              }
            >

              <span className="upload-option-icon">
                📁
              </span>

              <span>

                <strong>
                  Upload Photos
                </strong>

                <small>
                  Select multiple photos
                </small>

              </span>

            </button>

            {/* CAMERA INPUT */}

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={
                handleUploadChange
              }
              hidden
            />

            {/* MULTIPLE FILE INPUT */}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={
                handleUploadChange
              }
              hidden
            />

          </div>

          {/* ==================================================
              PHOTO HEADING
          ================================================== */}

          <div className="photo-heading-row">

            <div>

              <h3>
                Your Photos
              </h3>

              <span>
                {photos.length} / 10
                photos added
              </span>

            </div>

            {photos.length > 0 && (

              <button
                type="button"
                className="clear-photos-button"
                onClick={clearPhotos}
              >
                Clear All
              </button>

            )}

          </div>

          {/* ==================================================
              PHOTO PREVIEWS
          ================================================== */}

          {photos.length > 0 ? (

            <div className="photo-grid">

              {photos.map(
                (photo, index) => (

                  <div
                    className="photo-card"
                    key={photo.id}
                  >

                    <img
                      src={
                        photo.previewUrl
                      }
                      alt={`Laundry ${
                        index + 1
                      }`}
                    />

                    <div className="photo-number">
                      Photo {index + 1}
                    </div>

                    <button
                      type="button"
                      className="remove-photo"
                      onClick={() =>
                        removePhoto(
                          photo.id
                        )
                      }
                      title="Remove photo"
                    >
                      ×
                    </button>

                  </div>

                )
              )}

            </div>

          ) : (

            <div className="empty-photo-box">

              <div>
                📸
              </div>

              <strong>
                No photos added yet
              </strong>

              <span>
                Take photos or upload
                multiple photos from your
                device.
              </span>

            </div>

          )}

          {/* ==================================================
              PHOTO NOTE
          ================================================== */}

          <div className="photo-note">

            <span>
              ⓘ
            </span>

            <p>
              Add one photo for each
              clothing item. For example,
              5 clothes should have 5
              photos.
            </p>

          </div>

        </section>

        {/* ==================================================
            CLOTHING QUANTITIES
        ================================================== */}

        <section className="clothes-card quantity-card">

          <div className="clothes-heading">

            <div className="heading-icon basket-icon">
              ▦
            </div>

            <div>

              <h2>
                Number of Clothes
              </h2>

              <p>
                Select the quantity of
                each clothing type.
              </p>

            </div>

          </div>

          <div className="quantity-list">

            {clothes.map(
              (cloth) => (

                <div
                  className="quantity-row"
                  key={cloth.key}
                >

                  <div className="quantity-cloth">

                    <span className="quantity-icon">
                      {cloth.icon}
                    </span>

                    <strong>
                      {cloth.name}
                    </strong>

                  </div>

                  <div className="quantity-controls">

                    <button
                      type="button"
                      onClick={() =>
                        changeCount(
                          cloth.key,
                          -1
                        )
                      }
                      disabled={
                        counts[
                          cloth.key
                        ] === 0
                      }
                    >
                      −
                    </button>

                    <span>
                      {
                        counts[
                          cloth.key
                        ]
                      }
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        changeCount(
                          cloth.key,
                          1
                        )
                      }
                      disabled={
                        totalClothes >= 10
                      }
                    >
                      +
                    </button>

                  </div>

                </div>

              )
            )}

          </div>

          {/* ==================================================
              CLOTHES COUNTER
          ================================================== */}

          <div className="clothes-counter">

            <span>
              ⓘ
            </span>

            <div>

              <strong>
                {totalClothes} / 10
                Clothes Added
              </strong>

              <b>
                {remainingClothes}
                {" "}
                clothes remaining
              </b>

            </div>

          </div>

        </section>

        {/* ==================================================
            CONFIRMATION PREVIEW
        ================================================== */}

        <section className="confirmation-preview">

          <div className="confirmation-icon">
            ✓
          </div>

          <div>

            <h3>
              Photos & Laundry Confirmed
            </h3>

            <p>
              {photos.length}
              {" "}
              Photo
              {photos.length !== 1
                ? "s"
                : ""}
              {" • "}
              {totalClothes}
              {" "}
              Clothes
            </p>

          </div>

        </section>

        {/* ==================================================
            FINAL CONFIRM SECTION
        ================================================== */}

        <section className="confirm-section">

          <button
            type="button"
            className={`confirm-button ${
              !slipNumber.trim() ||
              photos.length === 0 ||
              totalClothes === 0 ||
              photos.length !==
                totalClothes
                ? "confirm-disabled"
                : ""
            }`}
            onClick={
              handleConfirmSubmission
            }
            disabled={
              submitting ||
              !slipNumber.trim() ||
              photos.length === 0 ||
              totalClothes === 0 ||
              photos.length !==
                totalClothes
            }
          >

            <span className="confirm-icon">
              ✓
            </span>

            {submitting
              ? "Submitting..."
              : "Confirm Laundry"}

          </button>

          {/* ==================================================
              DISABLED MESSAGES
          ================================================== */}

          {!slipNumber.trim() && (

            <p className="disabled-message">
              🔒 Enter your laundry slip
              number to continue
            </p>

          )}

          {slipNumber.trim() &&
            photos.length === 0 && (

              <p className="disabled-message">
                📷 Upload your laundry
                photos to continue
              </p>

            )}

          {slipNumber.trim() &&
            photos.length > 0 &&
            totalClothes === 0 && (

              <p className="disabled-message">
                🔢 Add the number of
                clothes to continue
              </p>

            )}

          {slipNumber.trim() &&
            photos.length > 0 &&
            totalClothes > 0 &&
            photos.length !==
              totalClothes && (

              <p className="disabled-message">
                ⚠️ Photos and clothes count
                must be the same
              </p>

            )}

          {/* ==================================================
              READY MESSAGE
          ================================================== */}

          {slipNumber.trim() &&
            photos.length > 0 &&
            totalClothes > 0 &&
            photos.length ===
              totalClothes && (

              <p className="enabled-message">
                ✓ Laundry is ready for
                submission
              </p>

            )}

        </section>

      </main>

    </div>
  );
}

export default SubmitLaundry;