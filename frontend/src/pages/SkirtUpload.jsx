import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/SkirtUpload.css";

function SkirtUpload() {
  const navigate = useNavigate();
  const galleryInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [images, setImages] = useState([]);
  const [notes, setNotes] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);

  const addImages = (files) => {
    const selected = Array.from(files || []);
    const remaining = 10 - images.length;

    if (remaining <= 0) {
      alert("You can add maximum 10 items.");
      return;
    }

    const newImages = selected.slice(0, remaining).map((file) => ({
      id: Date.now() + Math.random(),
      url: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...newImages]);
  };

  const handleGallery = (e) => {
    addImages(e.target.files);
    e.target.value = "";
  };

  const openCamera = async () => {
    if (images.length >= 10) {
      alert("You can add maximum 10 items.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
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
      alert("Camera access was denied or unavailable.");
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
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
    }, "image/jpeg", 0.9);
  };

  const removeImage = (id) => {
    setImages((prev) =>
      prev.filter((image) => image.id !== id)
    );
  };

  const handleDone = () => {
    localStorage.setItem(
      "skirtImages",
      JSON.stringify(images)
    );

    localStorage.setItem(
      "skirtNotes",
      notes
    );

    navigate("/submit-laundry");
  };

  return (
    <div className="skirt-page">

      <header className="skirt-header">

        <button
          className="skirt-back"
          onClick={() => navigate("/submit-laundry")}
        >
          ←
        </button>

        <h1>Skirt</h1>

      </header>


      <main className="skirt-main">

        <div className="skirt-card">

          {/* HEADING */}

          <div className="skirt-heading">

            <div>
              <h2>Upload Your Skirt</h2>

              <p>
                Add photos of your skirt (Max 10 items)
              </p>
            </div>

            <div className="skirt-counter">
              {images.length} / 10 Items Added
            </div>

          </div>


          {/* CAMERA + GALLERY */}

          <div className="skirt-options">

            <button
              className="skirt-option"
              onClick={openCamera}
            >

              <div className="skirt-option-icon">
                📷
              </div>

              <span>Camera</span>

            </button>


            <button
              className="skirt-option"
              onClick={() =>
                galleryInputRef.current?.click()
              }
            >

              <div className="skirt-option-icon">
                🖼️
              </div>

              <span>Gallery</span>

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


          <div className="skirt-divider"></div>


          {/* UPLOADED */}

          <section>

            <h3 className="skirt-upload-title">
              Your Uploaded Skirt
            </h3>

            <p className="skirt-help">
              Tap on image to preview • Click × to remove
            </p>


            <div className="skirt-images">

              {images.map((image) => (

                <div
                  className="skirt-image"
                  key={image.id}
                >

                  <img
                    src={image.url}
                    alt="Uploaded skirt"
                  />

                  <button
                    className="skirt-remove"
                    onClick={() =>
                      removeImage(image.id)
                    }
                  >
                    ×
                  </button>

                </div>

              ))}


              {images.length < 10 && (

                <button
                  className="skirt-add-more"
                  onClick={() =>
                    galleryInputRef.current?.click()
                  }
                >

                  <div className="skirt-upload-icon">
                    ↑
                  </div>

                  <strong>Add More</strong>

                  <span>
                    Up to 10 items
                  </span>

                </button>

              )}

            </div>

          </section>


          <div className="skirt-divider"></div>


          {/* NOTES */}

          <section>

            <h3 className="skirt-notes-title">
              Notes <span>(Optional)</span>
            </h3>

            <div className="skirt-notes-box">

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
            className="skirt-done"
            onClick={handleDone}
          >

            <div className="skirt-check">
              ✓
            </div>

            <div>
              <strong>Done</strong>

              <small>
                Save & Add Other Clothes
              </small>
            </div>

          </button>

        </div>

      </main>


      {/* CAMERA */}

      {cameraOpen && (

        <div className="skirt-camera-overlay">

          <div className="skirt-camera-box">

            <div className="skirt-camera-header">

              <h2>Take Photo</h2>

              <button onClick={closeCamera}>
                ×
              </button>

            </div>

            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="skirt-video"
            />

            <div className="skirt-camera-buttons">

              <button
                className="skirt-cancel"
                onClick={closeCamera}
              >
                Cancel
              </button>

              <button
                className="skirt-capture"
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

export default SkirtUpload;