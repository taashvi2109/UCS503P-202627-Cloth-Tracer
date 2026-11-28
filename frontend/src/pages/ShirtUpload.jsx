import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ShirtUpload.css";

function ShirtUpload() {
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
          name: `shirt-${Date.now()}.jpg`,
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
      "shirtImages",
      JSON.stringify(images)
    );

    localStorage.setItem(
      "shirtNotes",
      notes
    );

    localStorage.setItem(
      "shirtAdded",
      "true"
    );

    // Photo ho ya na ho,
    // directly Submit Laundry page par wapas
    navigate("/submit-laundry");
  };


  return (
    <div className="shirt-page">

      {/* HEADER */}

      <header className="shirt-header">

        <button
          className="shirt-back-button"
          onClick={() =>
            navigate("/submit-laundry")
          }
        >
          ←
        </button>

        <h1>Shirt</h1>

      </header>


      {/* MAIN */}

      <main className="shirt-main">

        <section className="shirt-upload-card">

          {/* HEADING */}

          <div className="shirt-upload-heading">

            <div>

              <h2>
                Upload Your Shirt
              </h2>

              <p>
                Add photos of your shirt (Max 10 items)
              </p>

            </div>

            <div className="shirt-item-counter">
              {images.length} / 10 Items Added
            </div>

          </div>


          {/* CAMERA + GALLERY */}

          <div className="shirt-upload-options">

            <button
              type="button"
              className="shirt-upload-option"
              onClick={openCamera}
            >

              <div className="shirt-upload-icon">
                📷
              </div>

              <span>
                Camera
              </span>

            </button>


            <button
              type="button"
              className="shirt-upload-option"
              onClick={() =>
                galleryInputRef.current?.click()
              }
            >

              <div className="shirt-upload-icon">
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


          <div className="shirt-section-line"></div>


          {/* UPLOADED SHIRT */}

          <section className="shirt-uploaded-section">

            <h3>
              Your Uploaded Shirt
            </h3>

            <p className="shirt-uploaded-help">
              Tap on image to preview • Click × to remove
            </p>


            <div className="shirt-image-grid">

              {images.map((image) => (

                <div
                  className="shirt-uploaded-image"
                  key={image.id}
                >

                  <img
                    src={image.url}
                    alt="Uploaded Shirt"
                  />

                  <button
                    type="button"
                    className="shirt-remove-image"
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
                  className="shirt-add-more"
                  onClick={() =>
                    galleryInputRef.current?.click()
                  }
                >

                  <div className="shirt-add-more-icon">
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


          <div className="shirt-section-line"></div>


          {/* NOTES */}

          <section className="shirt-notes-section">

            <h3>
              Notes <span>(Optional)</span>
            </h3>

            <div className="shirt-notes-box">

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

              <span className="shirt-character-count">
                {notes.length}/200
              </span>

            </div>

          </section>


          {/* DONE */}

          <button
            type="button"
            className="shirt-done-button"
            onClick={handleDone}
          >

            <span className="shirt-done-check">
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


      {/* CAMERA MODAL */}

      {cameraOpen && (

        <div className="shirt-camera-overlay">

          <div className="shirt-camera-box">

            <div className="shirt-camera-header">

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
              className="shirt-camera-video"
            />


            <div className="shirt-camera-controls">

              <button
                type="button"
                className="shirt-camera-cancel"
                onClick={closeCamera}
              >
                Cancel
              </button>

              <button
                type="button"
                className="shirt-capture-button"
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

export default ShirtUpload;