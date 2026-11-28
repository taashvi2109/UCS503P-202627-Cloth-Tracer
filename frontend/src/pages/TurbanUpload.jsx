import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/TurbanUpload.css";

function TurbanUpload() {
  const navigate = useNavigate();
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);

  const [images, setImages] = useState([]);
  const [notes, setNotes] = useState("");

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    const remaining = 10 - images.length;

    const newImages = files
      .slice(0, remaining)
      .map((file) => URL.createObjectURL(file));

    setImages((prev) => [...prev, ...newImages]);

    e.target.value = "";
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDone = () => {
    localStorage.setItem(
      "turbanUpload",
      JSON.stringify({
        images,
        notes,
      })
    );

    navigate("/submit-laundry");
  };

  return (
    <div className="turban-upload-page">

      {/* HEADER */}
      <header className="turban-header">
        <button
          className="turban-back-button"
          onClick={() => navigate("/submit-laundry")}
        >
          ←
        </button>

        <h1>Turban</h1>
      </header>

      {/* TITLE */}
      <section className="turban-title-card">
        <div>
          <h2>Upload Your Turban</h2>
          <p>Add photos of your turban (Max 10 items)</p>
        </div>

        <div className="turban-count">
          {images.length} / 10 Items Added
        </div>
      </section>

      {/* CAMERA / GALLERY */}
      <section className="turban-options">

        <button
          className="turban-option"
          onClick={() => cameraRef.current?.click()}
        >
          <div className="turban-option-icon">📷</div>
          <span>Camera</span>
        </button>

        <button
          className="turban-option"
          onClick={() => galleryRef.current?.click()}
        >
          <div className="turban-option-icon">🖼️</div>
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

      {/* UPLOADED TURBANS */}
      <section className="turban-uploaded">

        <h2>Your Uploaded Turban</h2>

        <p>
          Tap on image to preview • Long press to remove
        </p>

        <div className="turban-image-grid">

          {images.map((image, index) => (
            <div className="turban-image-card" key={index}>

              <img
                src={image}
                alt={`Turban ${index + 1}`}
              />

              <button
                className="turban-remove"
                onClick={() => removeImage(index)}
              >
                ×
              </button>

            </div>
          ))}

          {images.length < 10 && (
            <button
              className="turban-add-more"
              onClick={() => galleryRef.current?.click()}
            >
              <div className="turban-cloud">☁️</div>

              <strong>Add More</strong>

              <span>Up to 10 items</span>
            </button>
          )}

        </div>

      </section>

      {/* NOTES */}
      <section className="turban-notes">

        <h2>
          Notes <span>(Optional)</span>
        </h2>

        <textarea
          maxLength={200}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any special instructions..."
        />

        <div className="turban-counter">
          {notes.length}/200
        </div>

      </section>

      {/* DONE */}
      <button
        className="turban-done"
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

export default TurbanUpload;