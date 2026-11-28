import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/PyjamaUpload.css";

function PyjamaUpload() {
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
        "Camera access was denied or is not available. Please allow camera permission and try again."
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
          name: `pyjama-${Date.now()}.jpg`,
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
      "pyjamaImages",
      JSON.stringify(images)
    );

    localStorage.setItem(
      "pyjamaNotes",
      notes
    );

    localStorage.setItem(
      "pyjamaAdded",
      "true"
    );

    navigate("/submit-laundry");
  };


  return (
    <div className="pyjama-page">

      {/* =========================
          HEADER
      ========================= */}

      <header className="pyjama-header">

        <button
          className="pyjama-back-button"
          onClick={() =>
            navigate("/submit-laundry")
          }
        >
          ←
        </button>

        <h1>Pyjama</h1>

      </header>


      {/* =========================
          MAIN
      ========================= */}

      <main className="pyjama-main">

        <section className="pyjama-upload-card">

          {/* =========================
              TITLE
          ========================= */}

          <div className="pyjama-upload-heading">

            <div>

              <h2>
                Upload Your Pyjama
              </h2>

              <p>
                Add photos of your pyjama (Max 10 items)
              </p>

            </div>

            <div className="pyjama-item-counter">
              {images.length} / 10 Items Added
            </div>

          </div>


          {/* =========================
              CAMERA + GALLERY
          ========================= */}

          <div className="pyjama-upload-options">

            <button
              type="button"
              className="pyjama-upload-option"
              onClick={openCamera}
            >

              <div className="pyjama-upload-icon">
                📷
              </div>

              <span>
                Camera
              </span>

            </button>


            <button
              type="button"
              className="pyjama-upload-option"
              onClick={() =>
                galleryInputRef.current?.click()
              }
            >

              <div className="pyjama-upload-icon">
                🖼️
              </div>

              <span>
                Gallery
              </span>

            </button>

          </div>


          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={handleGallery}
          />


          <div className="pyjama-section-line"></div>


          {/* =========================
              UPLOADED PYJAMA
          ========================= */}

          <section className="pyjama-uploaded-section">

            <h3>
              Your Uploaded Pyjama
            </h3>

            <p className="pyjama-uploaded-help">
              Tap on image to preview • Click × to remove
            </p>


            <div className="pyjama-image-grid">

              {images.map((image) => (

                <div
                  className="pyjama-uploaded-image"
                  key={image.id}
                >

                  <img
                    src={image.url}
                    alt="Uploaded pyjama"
                  />

                  <button
                    type="button"
                    className="pyjama-remove-image"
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
                  className="pyjama-add-more"
                  onClick={() =>
                    galleryInputRef.current?.click()
                  }
                >

                  <div className="pyjama-add-more-icon">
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


          <div className="pyjama-section-line"></div>


          {/* =========================
              NOTES
          ========================= */}

          <section className="pyjama-notes-section">

            <h3>
              Notes <span>(Optional)</span>
            </h3>

            <div className="pyjama-notes-box">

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

              <span className="pyjama-character-count">
                {notes.length}/200
              </span>

            </div>

          </section>


          {/* =========================
              DONE
          ========================= */}

          <button
            type="button"
            className="pyjama-done-button"
            onClick={handleDone}
          >

            <span className="pyjama-done-check">
              ✓
            </span>

            <div>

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
          CAMERA MODAL
      ========================= */}

      {cameraOpen && (

        <div className="pyjama-camera-overlay">

          <div className="pyjama-camera-box">

            <div className="pyjama-camera-header">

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
              className="pyjama-camera-video"
            />


            <div className="pyjama-camera-controls">

              <button
                type="button"
                className="pyjama-camera-cancel"
                onClick={closeCamera}
              >
                Cancel
              </button>

              <button
                type="button"
                className="pyjama-capture-button"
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

export default PyjamaUpload;