import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/KurtaSalwarUpload.css";

function KurtaSalwarUpload() {
  const navigate = useNavigate();

  const galleryInputRef = useRef(null);
  const cameraVideoRef = useRef(null);
  const cameraStreamRef = useRef(null);

  const [images, setImages] = useState([]);
  const [notes, setNotes] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);

  // =========================
  // GALLERY
  // =========================

  const addImages = (files) => {
    const selectedFiles = Array.from(files || []);

    if (selectedFiles.length === 0) {
      return;
    }

    const remainingSlots = 10 - images.length;

    if (remainingSlots <= 0) {
      alert("You can add a maximum of 10 items.");
      return;
    }

    const filesToAdd = selectedFiles.slice(
      0,
      remainingSlots
    );

    const newImages = filesToAdd.map((file) => ({
      id: Date.now() + Math.random(),
      url: URL.createObjectURL(file),
      name: file.name,
    }));

    setImages((previousImages) => [
      ...previousImages,
      ...newImages,
    ]);
  };

  const handleGallery = (event) => {
    addImages(event.target.files);

    // Same file dobara select kar sake
    event.target.value = "";
  };


  // =========================
  // CAMERA
  // =========================

  const openCamera = async () => {
    if (images.length >= 10) {
      alert("You can add a maximum of 10 items.");
      return;
    }

    try {
      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "environment",
          },
          audio: false,
        });

      cameraStreamRef.current = stream;

      setCameraOpen(true);

      setTimeout(() => {
        if (cameraVideoRef.current) {
          cameraVideoRef.current.srcObject = stream;
        }
      }, 100);

    } catch (error) {
      console.error("Camera error:", error);

      alert(
        "Camera access was denied or is not available."
      );
    }
  };


  const closeCamera = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      cameraStreamRef.current = null;
    }

    setCameraOpen(false);
  };


  const takePhoto = () => {
    if (!cameraVideoRef.current) {
      return;
    }

    const video = cameraVideoRef.current;

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          return;
        }

        const imageUrl = URL.createObjectURL(blob);

        const newImage = {
          id: Date.now() + Math.random(),
          url: imageUrl,
          name: `kurta-salwar-${Date.now()}.jpg`,
        };

        setImages((previousImages) => [
          ...previousImages,
          newImage,
        ]);

        closeCamera();
      },
      "image/jpeg",
      0.9
    );
  };


  // =========================
  // REMOVE IMAGE
  // =========================

  const removeImage = (id) => {
    setImages((previousImages) =>
      previousImages.filter(
        (image) => image.id !== id
      )
    );
  };


  // =========================
  // DONE
  // =========================

  const handleDone = () => {
    localStorage.setItem(
      "kurtaSalwarImages",
      JSON.stringify(images)
    );

    localStorage.setItem(
      "kurtaSalwarNotes",
      notes
    );

    localStorage.setItem(
      "kurtaSalwarAdded",
      "true"
    );

    // Photo ho ya empty ho,
    // dono cases mein save karke back
    navigate("/submit-laundry");
  };


  return (
    <div className="kurta-page">

      {/* =========================
          HEADER
      ========================= */}

      <header className="kurta-header">

        <button
          className="kurta-back-button"
          onClick={() =>
            navigate("/submit-laundry")
          }
        >
          ←
        </button>

        <h1>
          Kurta / Salwar
        </h1>

      </header>


      {/* =========================
          MAIN
      ========================= */}

      <main className="kurta-main">

        <section className="kurta-card">

          {/* HEADING */}

          <div className="kurta-heading">

            <div>

              <h2>
                Upload Your Kurta / Salwar
              </h2>

              <p>
                Add photos of your kurta / salwar (Max 10 items)
              </p>

            </div>

            <div className="kurta-counter">
              {images.length} / 10 Items Added
            </div>

          </div>


          {/* =========================
              CAMERA + GALLERY
          ========================= */}

          <div className="kurta-options">

            <button
              type="button"
              className="kurta-option"
              onClick={openCamera}
            >

              <div className="kurta-option-icon">
                📷
              </div>

              <span>
                Camera
              </span>

            </button>


            <button
              type="button"
              className="kurta-option"
              onClick={() =>
                galleryInputRef.current?.click()
              }
            >

              <div className="kurta-option-icon">
                🖼️
              </div>

              <span>
                Gallery
              </span>

            </button>

          </div>


          {/* HIDDEN GALLERY INPUT */}

          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={handleGallery}
          />


          <div className="kurta-line"></div>


          {/* =========================
              UPLOADED CLOTHES
          ========================= */}

          <section className="kurta-uploaded">

            <h3>
              Your Uploaded Kurta / Salwar
            </h3>

            <p className="kurta-help">
              Tap on image to preview • Click × to remove
            </p>


            <div className="kurta-image-grid">

              {images.map((image) => (

                <div
                  className="kurta-image-box"
                  key={image.id}
                >

                  <img
                    src={image.url}
                    alt="Uploaded Kurta / Salwar"
                  />

                  <button
                    type="button"
                    className="kurta-remove"
                    onClick={() =>
                      removeImage(image.id)
                    }
                  >
                    ×
                  </button>

                </div>

              ))}


              {/* ADD MORE */}

              {images.length < 10 && (

                <button
                  type="button"
                  className="kurta-add-more"
                  onClick={() =>
                    galleryInputRef.current?.click()
                  }
                >

                  <div className="kurta-add-icon">
                    ↑
                  </div>

                  <strong>
                    Add More
                  </strong>

                  <span>
                    Up to 10 items
                  </span>

                </button>

              )}

            </div>

          </section>


          <div className="kurta-line"></div>


          {/* =========================
              NOTES
          ========================= */}

          <section className="kurta-notes">

            <h3>
              Notes <span>(Optional)</span>
            </h3>

            <div className="kurta-notes-box">

              <textarea
                value={notes}
                onChange={(event) =>
                  setNotes(
                    event.target.value.slice(0, 200)
                  )
                }
                maxLength={200}
                placeholder="Add any special instructions..."
              />

              <span>
                {notes.length}/200
              </span>

            </div>

          </section>


          {/* =========================
              DONE
          ========================= */}

          <button
            type="button"
            className="kurta-done"
            onClick={handleDone}
          >

            <div className="kurta-check">
              ✓
            </div>

            <div className="kurta-done-text">

              <strong>
                Done
              </strong>

              <small>
                Save & Add Other Clothes
              </small>

            </div>

          </button>

        </section>

      </main>


      {/* =========================
          CAMERA
      ========================= */}

      {cameraOpen && (

        <div className="kurta-camera-overlay">

          <div className="kurta-camera-box">

            <div className="kurta-camera-header">

              <h2>
                Take Photo
              </h2>

              <button
                type="button"
                onClick={closeCamera}
              >
                ×
              </button>

            </div>


            <video
              ref={cameraVideoRef}
              autoPlay
              playsInline
              className="kurta-camera-video"
            />


            <div className="kurta-camera-controls">

              <button
                type="button"
                className="kurta-cancel"
                onClick={closeCamera}
              >
                Cancel
              </button>

              <button
                type="button"
                className="kurta-capture"
                onClick={takePhoto}
              >
                📷
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default KurtaSalwarUpload;