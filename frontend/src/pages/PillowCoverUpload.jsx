import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/PillowCoverUpload.css";

function PillowCoverUpload() {
  const navigate = useNavigate();

  const galleryInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [images, setImages] = useState([]);
  const [notes, setNotes] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);

  // =========================
  // GALLERY
  // =========================

  const handleGallery = (e) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    const remaining = 10 - images.length;

    if (remaining <= 0) {
      alert("You can add maximum 10 items.");
      return;
    }

    const filesToAdd = files.slice(0, remaining);

    const newImages = filesToAdd.map((file) => ({
      id: Date.now() + Math.random(),
      url: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...newImages]);

    e.target.value = "";
  };


  // =========================
  // CAMERA
  // =========================

  const openCamera = async () => {
    if (images.length >= 10) {
      alert("You can add maximum 10 items.");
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

      streamRef.current = stream;
      setCameraOpen(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);

    } catch (error) {
      console.error(error);
      alert("Camera access is not available.");
    }
  };


  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      streamRef.current = null;
    }

    setCameraOpen(false);
  };


  const takePhoto = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;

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

    canvas.toBlob((blob) => {
      if (!blob) return;

      const newImage = {
        id: Date.now() + Math.random(),
        url: URL.createObjectURL(blob),
      };

      setImages((prev) => [...prev, newImage]);

      closeCamera();
    }, "image/jpeg");
  };


  // =========================
  // REMOVE
  // =========================

  const removeImage = (id) => {
    setImages((prev) =>
      prev.filter((image) => image.id !== id)
    );
  };


  // =========================
  // DONE
  // =========================

  const handleDone = () => {
    localStorage.setItem(
      "pillowCoverImages",
      JSON.stringify(images)
    );

    localStorage.setItem(
      "pillowCoverNotes",
      notes
    );

    navigate("/submit-laundry");
  };


  return (
    <div className="pillow-page">

      {/* HEADER */}

      <header className="pillow-header">

        <button
          className="pillow-back"
          onClick={() =>
            navigate("/submit-laundry")
          }
        >
          ←
        </button>

        <h1>
          Pillow Cover
        </h1>

      </header>


      {/* MAIN */}

      <main className="pillow-main">

        <div className="pillow-card">

          {/* TITLE */}

          <div className="pillow-heading">

            <div>
              <h2>
                Upload Your Pillow Cover
              </h2>

              <p>
                Add photos of your pillow cover (Max 10 items)
              </p>
            </div>

            <div className="pillow-counter">
              {images.length} / 10 Items Added
            </div>

          </div>


          {/* CAMERA + GALLERY */}

          <div className="pillow-options">

            <button
              type="button"
              className="pillow-option"
              onClick={openCamera}
            >

              <div className="pillow-option-icon">
                📷
              </div>

              <span>
                Camera
              </span>

            </button>


            <button
              type="button"
              className="pillow-option"
              onClick={() =>
                galleryInputRef.current?.click()
              }
            >

              <div className="pillow-option-icon">
                🖼️
              </div>

              <span>
                Gallery
              </span>

            </button>

          </div>


          {/* HIDDEN INPUT */}

          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={handleGallery}
          />


          <div className="pillow-divider"></div>


          {/* UPLOADED */}

          <section>

            <h3 className="pillow-upload-title">
              Your Uploaded Pillow Cover
            </h3>

            <p className="pillow-help">
              Tap on image to preview • Click × to remove
            </p>


            <div className="pillow-images">

              {images.map((image) => (

                <div
                  className="pillow-image"
                  key={image.id}
                >

                  <img
                    src={image.url}
                    alt="Uploaded pillow cover"
                  />

                  <button
                    type="button"
                    className="pillow-remove"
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
                  className="pillow-add-more"
                  onClick={() =>
                    galleryInputRef.current?.click()
                  }
                >

                  <div className="pillow-upload-icon">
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


          <div className="pillow-divider"></div>


          {/* NOTES */}

          <section>

            <h3 className="pillow-notes-title">
              Notes <span>(Optional)</span>
            </h3>

            <div className="pillow-notes-box">

              <textarea
                value={notes}
                maxLength={200}
                onChange={(e) =>
                  setNotes(e.target.value)
                }
                placeholder="Add any special instructions..."
              />

              <span>
                {notes.length}/200
              </span>

            </div>

          </section>


          {/* DONE */}

          <button
            type="button"
            className="pillow-done"
            onClick={handleDone}
          >

            <div className="pillow-check">
              ✓
            </div>

            <div className="pillow-done-text">

              <strong>
                Done
              </strong>

              <small>
                Save & Add Other Clothes
              </small>

            </div>

          </button>

        </div>

      </main>


      {/* CAMERA */}

      {cameraOpen && (

        <div className="pillow-camera-overlay">

          <div className="pillow-camera-box">

            <div className="pillow-camera-header">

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
              ref={videoRef}
              autoPlay
              playsInline
              className="pillow-video"
            />


            <div className="pillow-camera-buttons">

              <button
                type="button"
                className="pillow-cancel"
                onClick={closeCamera}
              >
                Cancel
              </button>

              <button
                type="button"
                className="pillow-capture"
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

export default PillowCoverUpload;