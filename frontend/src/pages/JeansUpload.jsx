import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/JeansUpload.css";

function JeansUpload() {
  const navigate = useNavigate();

  const galleryInputRef = useRef(null);
  const cameraVideoRef = useRef(null);
  const cameraStreamRef = useRef(null);

  const [images, setImages] = useState([]);
  const [notes, setNotes] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);

  /* =========================
     GALLERY
  ========================= */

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

    const filesToAdd = selectedFiles.slice(0, remainingSlots);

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

  /* =========================
     CAMERA
  ========================= */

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

    canvas.toBlob((blob) => {
      if (!blob) {
        return;
      }

      const imageUrl = URL.createObjectURL(blob);

      const newImage = {
        id: Date.now() + Math.random(),
        url: imageUrl,
        name: `jeans-${Date.now()}.jpg`,
      };

      setImages((previousImages) => [
        ...previousImages,
        newImage,
      ]);

      closeCamera();

    }, "image/jpeg", 0.9);
  };

  /* =========================
     REMOVE IMAGE
  ========================= */

  const removeImage = (id) => {
    setImages((previousImages) =>
      previousImages.filter(
        (image) => image.id !== id
      )
    );
  };

  /* =========================
     DONE
  ========================= */

  const handleDone = () => {
    /*
      Save whatever is available.

      Empty is also allowed.
    */

    localStorage.setItem(
      "jeansImages",
      JSON.stringify(images)
    );

    localStorage.setItem(
      "jeansNotes",
      notes
    );

    localStorage.setItem(
      "jeansAdded",
      "true"
    );

    // Go back to Submit Laundry
    navigate("/submit-laundry");
  };

  return (
    <div className="jeans-page">

      {/* =========================
          HEADER
      ========================= */}

      <header className="jeans-header">

        <button
          className="jeans-back-button"
          onClick={() => navigate("/submit-laundry")}
        >
          ←
        </button>

        <div>
          <h1>Jeans</h1>
        </div>

      </header>


      {/* =========================
          MAIN
      ========================= */}

      <main className="jeans-main">

        <section className="upload-card">

          {/* =========================
              TITLE
          ========================= */}

          <div className="upload-heading">

            <div>

              <h2>
                Upload Your Jeans
              </h2>

              <p>
                Add photos of your jeans (Max 10 items)
              </p>

            </div>

            <div className="item-counter">
              {images.length} / 10 Items Added
            </div>

          </div>


          {/* =========================
              CAMERA / GALLERY
          ========================= */}

          <div className="upload-options">

            <button
              type="button"
              className="upload-option"
              onClick={openCamera}
            >

              <div className="upload-icon">
                📷
              </div>

              <span>
                Camera
              </span>

            </button>


            <button
              type="button"
              className="upload-option"
              onClick={() =>
                galleryInputRef.current?.click()
              }
            >

              <div className="upload-icon">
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


          <div className="section-line"></div>


          {/* =========================
              UPLOADED JEANS
          ========================= */}

          <section className="uploaded-section">

            <h3>
              Your Uploaded Jeans
            </h3>

            <p className="uploaded-help">
              Tap on image to preview • Click × to remove
            </p>


            <div className="image-grid">

              {images.map((image) => (

                <div
                  className="uploaded-image"
                  key={image.id}
                >

                  <img
                    src={image.url}
                    alt="Uploaded jeans"
                  />

                  <button
                    type="button"
                    className="remove-image"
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
                  className="add-more"
                  onClick={() =>
                    galleryInputRef.current?.click()
                  }
                >

                  <div className="add-more-icon">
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


          <div className="section-line"></div>


          {/* =========================
              NOTES
          ========================= */}

          <section className="notes-section">

            <h3>
              Notes <span>(Optional)</span>
            </h3>

            <div className="notes-box">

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

              <span className="character-count">
                {notes.length}/200
              </span>

            </div>

          </section>


          {/* =========================
              DONE
          ========================= */}

          <button
            type="button"
            className="done-button"
            onClick={handleDone}
          >

            <span className="done-check">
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

        <div className="camera-overlay">

          <div className="camera-box">

            <div className="camera-header">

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
              className="camera-video"
            />


            <div className="camera-controls">

              <button
                type="button"
                className="camera-cancel"
                onClick={closeCamera}
              >
                Cancel
              </button>

              <button
                type="button"
                className="capture-button"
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

export default JeansUpload;