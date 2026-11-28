import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/TowelUpload.css";

function TowelUpload() {
  const navigate = useNavigate();
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);

  const [images, setImages] = useState([]);
  const [notes, setNotes] = useState("");

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    const remaining = 10 - images.length;
    const selectedFiles = files.slice(0, remaining);

    const newImages = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setImages((prev) => [...prev, ...newImages]);

    e.target.value = "";
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDone = () => {
    // Save the towel data locally
    localStorage.setItem(
      "towelUpload",
      JSON.stringify({
        images,
        notes,
      })
    );

    // Go back to Submit Laundry
    navigate("/submit-laundry");
  };

  return (
    <div className="towel-upload-page">

      {/* HEADER */}
      <header className="upload-header">
        <button
          className="back-button"
          onClick={() => navigate("/submit-laundry")}
        >
          ←
        </button>

        <h1>Towel / H-Towel</h1>
      </header>

      {/* HERO */}
      <div className="upload-hero">
        <div>
          <h2>Upload Your Towel / H-Towel</h2>
          <p>
            Add photos of your towel / h-towel (Max 10 items)
          </p>
        </div>

        <div className="items-count">
          {images.length} / 10 Items Added
        </div>
      </div>

      {/* CAMERA + GALLERY */}
      <section className="upload-options">

        <button
          className="upload-option"
          onClick={() => cameraRef.current?.click()}
        >
          <div className="option-icon">📷</div>
          <span>Camera</span>
        </button>

        <button
          className="upload-option"
          onClick={() => galleryRef.current?.click()}
        >
          <div className="option-icon">🖼️</div>
          <span>Gallery</span>
        </button>

        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={handleFiles}
        />

        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={handleFiles}
        />

      </section>

      <hr />

      {/* UPLOADED TOWELS */}
      <section className="uploaded-section">

        <h2>Your Uploaded Towel / H-Towel</h2>

        <p className="upload-hint">
          Tap on image to preview • Long press to remove
        </p>

        <div className="image-grid">

          {images.map((image, index) => (
            <div className="image-card" key={index}>

              <img
                src={image}
                alt={`Towel ${index + 1}`}
              />

              <button
                className="remove-image"
                onClick={() => removeImage(index)}
              >
                ×
              </button>

            </div>
          ))}

          {/* ADD MORE */}
          {images.length < 10 && (
            <button
              className="add-more"
              onClick={() => galleryRef.current?.click()}
            >
              <div className="add-icon">☁️</div>

              <strong>Add More</strong>

              <span>Up to 10 items</span>
            </button>
          )}

        </div>

      </section>

      {/* NOTES */}
      <section className="notes-section">

        <h2>
          Notes <span>(Optional)</span>
        </h2>

        <textarea
          maxLength={200}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any special instructions..."
        />

        <div className="character-count">
          {notes.length}/200
        </div>

      </section>

      {/* DONE */}
      <button
        className="done-button"
        onClick={handleDone}
      >
        <span>✓</span>

        <div>
          <strong>Done</strong>
          <small>Save & Add Other Clothes</small>
        </div>
      </button>

    </div>
  );
}

export default TowelUpload;