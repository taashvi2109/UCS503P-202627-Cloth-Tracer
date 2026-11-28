import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/UpperHoodUpload.css";

function UpperHoodUpload() {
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
      "upperHoodUpload",
      JSON.stringify({
        images,
        notes,
      })
    );

    navigate("/submit-laundry");
  };

  return (
    <div className="upper-hood-upload-page">

      {/* HEADER */}
      <header className="upper-hood-header">
        <button
          className="upper-hood-back"
          onClick={() => navigate("/submit-laundry")}
        >
          ←
        </button>

        <h1>Upper / Hood</h1>
      </header>

      {/* TITLE */}
      <section className="upper-hood-title">

        <div>
          <h2>Upload Your Upper / Hood</h2>

          <p>
            Add photos of your upper / hood (Max 10 items)
          </p>
        </div>

        <div className="upper-hood-count">
          {images.length} / 10 Items Added
        </div>

      </section>

      {/* CAMERA + GALLERY */}
      <section className="upper-hood-options">

        <button
          className="upper-hood-option"
          onClick={() => cameraRef.current?.click()}
        >
          <div className="upper-hood-option-icon">
            📷
          </div>

          <span>Camera</span>
        </button>

        <button
          className="upper-hood-option"
          onClick={() => galleryRef.current?.click()}
        >
          <div className="upper-hood-option-icon">
            🖼️
          </div>

          <span>Gallery</span>
        </button>

        {/* CAMERA */}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={handleFiles}
        />

        {/* GALLERY */}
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

      {/* UPLOADED UPPER / HOOD */}
      <section className="upper-hood-uploaded">

        <h2>Your Uploaded Upper / Hood</h2>

        <p className="upper-hood-hint">
          Tap on image to preview • Long press to remove
        </p>

        <div className="upper-hood-image-grid">

          {images.map((image, index) => (
            <div
              className="upper-hood-image-card"
              key={index}
            >

              <img
                src={image}
                alt={`Upper ${index + 1}`}
              />

              <button
                className="upper-hood-remove"
                onClick={() => removeImage(index)}
              >
                ×
              </button>

            </div>
          ))}

          {/* ADD MORE */}
          {images.length < 10 && (
            <button
              className="upper-hood-add-more"
              onClick={() => galleryRef.current?.click()}
            >
              <div className="upper-hood-cloud">
                ☁️
              </div>

              <strong>Add More</strong>

              <span>Up to 10 items</span>
            </button>
          )}

        </div>

      </section>

      {/* NOTES */}
      <section className="upper-hood-notes">

        <h2>
          Notes <span>(Optional)</span>
        </h2>

        <textarea
          maxLength={200}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any special instructions..."
        />

        <div className="upper-hood-counter">
          {notes.length}/200
        </div>

      </section>

      {/* DONE */}
      <button
        className="upper-hood-done"
        onClick={handleDone}
      >
        <span>✓</span>

        <div>
          <strong>Done</strong>

          <small>
            Save & Add Other Clothes
          </small>
        </div>
      </button>

    </div>
  );
}

export default UpperHoodUpload;