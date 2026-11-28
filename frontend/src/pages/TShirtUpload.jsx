import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/TShirtUpload.css";

function TShirtUpload() {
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
          name: `tshirt-${Date.now()}.jpg`,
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
      "tshirtImages",
      JSON.stringify(images)
    );

    localStorage.setItem(
      "tshirtNotes",
      notes
    );

    localStorage.setItem(
      "tshirtAdded",
      "true"
    );

    navigate("/submit-laundry");
  };


  return (
    <div className="tshirt-page">

      {/* =========================
          HEADER
      ========================= */}

      <header className="tshirt-header">

        <button
          className="tshirt-back-button"
          onClick={() =>
            navigate("/submit-laundry")
          }
        >
          ←
        </button>

        <h1>T-Shirt</h1>

      </header>


      {/* =========================
          MAIN
      ========================= */}

      <main className="tshirt-main">

        <section className="tshirt-upload-card">

          {/* HEADING */}

          <div className="tshirt-upload-heading">

            <div>

              <h2>
                Upload Your T-Shirt
              </h2>

              <p>
                Add photos of your t-shirt (Max 10 items)
              </p>

            </div>

            <div className="tshirt-item-counter">
              {images.length} / 10 Items Added
            </div>

          </div>


          {/* CAMERA + GALLERY */}

          <div className="tshirt-upload-options">

            <button
              type="button"
              className="tshirt-upload-option"
              onClick={openCamera}
            >

              <div className="tshirt-upload-icon">
                📷
              </div>

              <span>
                Camera
              </span>

            </button>


            <button
              type="button"
              className="tshirt-upload-option"
              onClick={() =>
                galleryInputRef.current?.click()
              }
            >

              <div className="tshirt-upload-icon">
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


          <div className="tshirt-section-line"></div>


          {/* UPLOADED T-SHIRTS */}

          <section className="tshirt-uploaded-section">

            <h3>
              Your Uploaded T-Shirt
            </h3>

            <p className="tshirt-uploaded-help">
              Tap on image to preview • Click × to remove
            </p>


            <div className="tshirt-image-grid">

              {images.map((image) => (

                <div
                  className="tshirt-uploaded-image"
                  key={image.id}
                >

                  <img
                    src={image.url}
                    alt="Uploaded T-Shirt"
                  />

                  <button
                    type="button"
                    className="tshirt-remove-image"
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
                  className="tshirt-add-more"
                  onClick={() =>
                    galleryInputRef.current?.click()
                  }
                >

                  <div className="tshirt-add-more-icon">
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


          <div className="tshirt-section-line"></div>


          {/* NOTES */}

          <section className="tshirt-notes-section">

            <h3>
              Notes <span>(Optional)</span>
            </h3>

            <div className="tshirt-notes-box">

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

              <span className="tshirt-character-count">
                {notes.length}/200
              </span>

            </div>

          </section>


          {/* DONE */}

          <button
            type="button"
            className="tshirt-done-button"
            onClick={handleDone}
          >

            <span className="tshirt-done-check">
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

        <div className="tshirt-camera-overlay">

          <div className="tshirt-camera-box">

            <div className="tshirt-camera-header">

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
              className="tshirt-camera-video"
            />


            <div className="tshirt-camera-controls">

              <button
                type="button"
                className="tshirt-camera-cancel"
                onClick={closeCamera}
              >
                Cancel
              </button>

              <button
                type="button"
                className="tshirt-capture-button"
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

export default TShirtUpload;