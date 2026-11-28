import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/DupattaUpload.css";

function DupattaUpload() {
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

  const addImages = (files) => {
    const selectedFiles = Array.from(files || []);

    if (selectedFiles.length === 0) {
      return;
    }

    const remainingSlots = 10 - images.length;

    if (remainingSlots <= 0) {
      alert("You can add maximum 10 items.");
      return;
    }

    const filesToAdd = selectedFiles.slice(
      0,
      remainingSlots
    );

    const newImages = filesToAdd.map((file) => ({
      id: Date.now() + Math.random(),
      url: URL.createObjectURL(file),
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

      alert(
        "Camera access was denied or is unavailable."
      );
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
    if (!videoRef.current) {
      return;
    }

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

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          return;
        }

        const newImage = {
          id: Date.now() + Math.random(),
          url: URL.createObjectURL(blob),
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
  // REMOVE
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
      "dupattaImages",
      JSON.stringify(images)
    );

    localStorage.setItem(
      "dupattaNotes",
      notes
    );

    navigate("/submit-laundry");
  };


  return (
    <div className="dupatta-page">

      {/* =========================
          HEADER
      ========================= */}

      <header className="dupatta-header">

        <button
          className="dupatta-back"
          onClick={() =>
            navigate("/submit-laundry")
          }
        >
          ←
        </button>

        <h1>
          Dupatta
        </h1>

      </header>


      {/* =========================
          MAIN
      ========================= */}

      <main className="dupatta-main">

        <div className="dupatta-card">

          {/* HEADING */}

          <div className="dupatta-heading">

            <div>

              <h2>
                Upload Your Dupatta
              </h2>

              <p>
                Add photos of your dupatta (Max 10 items)
              </p>

            </div>

            <div className="dupatta-counter">
              {images.length} / 10 Items Added
            </div>

          </div>


          {/* CAMERA + GALLERY */}

          <div className="dupatta-options">

            <button
              type="button"
              className="dupatta-option"
              onClick={openCamera}
            >

              <div className="dupatta-option-icon">
                📷
              </div>

              <span>
                Camera
              </span>

            </button>


            <button
              type="button"
              className="dupatta-option"
              onClick={() =>
                galleryInputRef.current?.click()
              }
            >

              <div className="dupatta-option-icon">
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


          <div className="dupatta-divider"></div>


          {/* =========================
              UPLOADED DUPATTA
          ========================= */}

          <section>

            <h3 className="dupatta-upload-title">
              Your Uploaded Dupatta
            </h3>

            <p className="dupatta-help">
              Tap on image to preview • Click × to remove
            </p>


            <div className="dupatta-images">

              {images.map((image) => (

                <div
                  className="dupatta-image"
                  key={image.id}
                >

                  <img
                    src={image.url}
                    alt="Uploaded dupatta"
                  />

                  <button
                    type="button"
                    className="dupatta-remove"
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
                  className="dupatta-add-more"
                  onClick={() =>
                    galleryInputRef.current?.click()
                  }
                >

                  <div className="dupatta-upload-icon">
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


          <div className="dupatta-divider"></div>


          {/* =========================
              NOTES
          ========================= */}

          <section>

            <h3 className="dupatta-notes-title">
              Notes <span>(Optional)</span>
            </h3>

            <div className="dupatta-notes-box">

              <textarea
                value={notes}
                maxLength={200}
                onChange={(event) =>
                  setNotes(event.target.value)
                }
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
            className="dupatta-done"
            onClick={handleDone}
          >

            <div className="dupatta-check">
              ✓
            </div>

            <div className="dupatta-done-text">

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


      {/* =========================
          CAMERA MODAL
      ========================= */}

      {cameraOpen && (

        <div className="dupatta-camera-overlay">

          <div className="dupatta-camera-box">

            <div className="dupatta-camera-header">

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
              className="dupatta-video"
            />


            <div className="dupatta-camera-buttons">

              <button
                type="button"
                className="dupatta-cancel"
                onClick={closeCamera}
              >
                Cancel
              </button>

              <button
                type="button"
                className="dupatta-capture"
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

export default DupattaUpload;