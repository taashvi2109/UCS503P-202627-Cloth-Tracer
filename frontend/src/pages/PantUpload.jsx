import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/PantUpload.css";

function PantUpload() {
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

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          return;
        }

        const imageUrl = URL.createObjectURL(blob);

        const newImage = {
          id: Date.now() + Math.random(),
          url: imageUrl,
          name: `pant-${Date.now()}.jpg`,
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

    localStorage.setItem(
      "pantImages",
      JSON.stringify(images)
    );

    localStorage.setItem(
      "pantNotes",
      notes
    );

    localStorage.setItem(
      "pantAdded",
      "true"
    );

    navigate("/submit-laundry");
  };


  return (
    <div className="pant-page">

      {/* =========================
          HEADER
      ========================= */}

      <header className="pant-header">

        <button
          className="pant-back-button"
          onClick={() =>
            navigate("/submit-laundry")
          }
        >
          ←
        </button>

        <div>
          <h1>Pant</h1>
        </div>

      </header>


      {/* =========================
          MAIN
      ========================= */}

      <main className="pant-main">

        <section className="pant-upload-card">

          {/* TITLE */}

          <div className="pant-upload-heading">

            <div>

              <h2>
                Upload Your Pant
              </h2>

              <p>
                Add photos of your pant (Max 10 items)
              </p>

            </div>

            <div className="pant-item-counter">
              {images.length} / 10 Items Added
            </div>

          </div>


          {/* CAMERA + GALLERY */}

          <div className="pant-upload-options">

            <button
              type="button"
              className="pant-upload-option"
              onClick={openCamera}
            >

              <div className="pant-upload-icon">
                📷
              </div>

              <span>
                Camera
              </span>

            </button>


            <button
              type="button"
              className="pant-upload-option"
              onClick={() =>
                galleryInputRef.current?.click()
              }
            >

              <div className="pant-upload-icon">
                🖼️
              </div>

              <span>
                Gallery
              </span>

            </button>

          </div>


          {/* GALLERY INPUT */}

          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={handleGallery}
          />


          <div className="pant-section-line"></div>


          {/* UPLOADED PANTS */}

          <section className="pant-uploaded-section">

            <h3>
              Your Uploaded Pant
            </h3>

            <p className="pant-uploaded-help">
              Tap on image to preview • Click × to remove
            </p>


            <div className="pant-image-grid">

              {images.map((image) => (

                <div
                  className="pant-uploaded-image"
                  key={image.id}
                >

                  <img
                    src={image.url}
                    alt="Uploaded pant"
                  />

                  <button
                    type="button"
                    className="pant-remove-image"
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
                  className="pant-add-more"
                  onClick={() =>
                    galleryInputRef.current?.click()
                  }
                >

                  <div className="pant-add-more-icon">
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


          <div className="pant-section-line"></div>


          {/* NOTES */}

          <section className="pant-notes-section">

            <h3>
              Notes <span>(Optional)</span>
            </h3>

            <div className="pant-notes-box">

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

              <span className="pant-character-count">
                {notes.length}/200
              </span>

            </div>

          </section>


          {/* DONE */}

          <button
            type="button"
            className="pant-done-button"
            onClick={handleDone}
          >

            <span className="pant-done-check">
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
          CAMERA
      ========================= */}

      {cameraOpen && (

        <div className="pant-camera-overlay">

          <div className="pant-camera-box">

            <div className="pant-camera-header">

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
              className="pant-camera-video"
            />


            <div className="pant-camera-controls">

              <button
                type="button"
                className="pant-camera-cancel"
                onClick={closeCamera}
              >
                Cancel
              </button>

              <button
                type="button"
                className="pant-capture-button"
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

export default PantUpload;