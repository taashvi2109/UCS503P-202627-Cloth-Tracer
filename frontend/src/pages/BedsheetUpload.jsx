import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/BedsheetUpload.css";

function BedsheetUpload() {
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

    const filesToAdd = selectedFiles.slice(0, remainingSlots);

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
      "bedsheetImages",
      JSON.stringify(images)
    );

    localStorage.setItem(
      "bedsheetNotes",
      notes
    );

    navigate("/submit-laundry");
  };


  return (
    <div className="bedsheet-page">

      {/* HEADER */}

      <header className="bedsheet-header">

        <button
          className="bedsheet-back"
          onClick={() =>
            navigate("/submit-laundry")
          }
        >
          ←
        </button>

        <h1>
          Bedsheet
        </h1>

      </header>


      {/* MAIN */}

      <main className="bedsheet-main">

        <div className="bedsheet-card">

          {/* HEADING */}

          <div className="bedsheet-heading">

            <div>

              <h2>
                Upload Your Bedsheet
              </h2>

              <p>
                Add photos of your bedsheet (Max 10 items)
              </p>

            </div>

            <div className="bedsheet-counter">
              {images.length} / 10 Items Added
            </div>

          </div>


          {/* CAMERA + GALLERY */}

          <div className="bedsheet-options">

            <button
              type="button"
              className="bedsheet-option"
              onClick={openCamera}
            >

              <div className="bedsheet-option-icon">
                📷
              </div>

              <span>
                Camera
              </span>

            </button>


            <button
              type="button"
              className="bedsheet-option"
              onClick={() =>
                galleryInputRef.current?.click()
              }
            >

              <div className="bedsheet-option-icon">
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


          <div className="bedsheet-divider"></div>


          {/* UPLOADED BEDSHEETS */}

          <section>

            <h3 className="bedsheet-upload-title">
              Your Uploaded Bedsheet
            </h3>

            <p className="bedsheet-help">
              Tap on image to preview • Click × to remove
            </p>


            <div className="bedsheet-images">

              {images.map((image) => (

                <div
                  className="bedsheet-image"
                  key={image.id}
                >

                  <img
                    src={image.url}
                    alt="Uploaded bedsheet"
                  />

                  <button
                    type="button"
                    className="bedsheet-remove"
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
                  className="bedsheet-add-more"
                  onClick={() =>
                    galleryInputRef.current?.click()
                  }
                >

                  <div className="bedsheet-upload-icon">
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


          <div className="bedsheet-divider"></div>


          {/* NOTES */}

          <section>

            <h3 className="bedsheet-notes-title">
              Notes <span>(Optional)</span>
            </h3>

            <div className="bedsheet-notes-box">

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


          {/* DONE */}

          <button
            type="button"
            className="bedsheet-done"
            onClick={handleDone}
          >

            <div className="bedsheet-check">
              ✓
            </div>

            <div className="bedsheet-done-text">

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


      {/* CAMERA MODAL */}

      {cameraOpen && (

        <div className="bedsheet-camera-overlay">

          <div className="bedsheet-camera-box">

            <div className="bedsheet-camera-header">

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
              className="bedsheet-video"
            />


            <div className="bedsheet-camera-buttons">

              <button
                type="button"
                className="bedsheet-cancel"
                onClick={closeCamera}
              >
                Cancel
              </button>

              <button
                type="button"
                className="bedsheet-capture"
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

export default BedsheetUpload;