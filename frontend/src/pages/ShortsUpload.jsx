import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ShortsUpload.css";

function ShortsUpload() {
  const navigate = useNavigate();

  const [images, setImages] = useState([]);
  const [notes, setNotes] = useState("");

  const handleGallery = (e) => {
    const files = Array.from(e.target.files || []);

    if (images.length + files.length > 10) {
      alert("You can add maximum 10 items.");
      return;
    }

    const newImages = files.map((file) =>
      URL.createObjectURL(file)
    );

    setImages((prev) => [...prev, ...newImages]);
  };

  const handleCamera = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (images.length >= 10) {
      alert("You can add maximum 10 items.");
      return;
    }

    const imageUrl = URL.createObjectURL(file);

    setImages((prev) => [...prev, imageUrl]);
  };

  const removeImage = (index) => {
    setImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  const handleDone = () => {
    // Save whatever has been added.
    // Empty page is also allowed.
    navigate("/submit-laundry");
  };

  return (
    <div className="shorts-upload-page">

      {/* HEADER */}
      <header className="shorts-header">

        <button
          className="shorts-back"
          onClick={() => navigate("/submit-laundry")}
        >
          ←
        </button>

        <h1>Shorts</h1>

      </header>


      {/* MAIN CARD */}
      <main className="shorts-container">

        {/* TOP SECTION */}
        <section className="shorts-top">

          <div className="shorts-heading">

            <h2>Upload Your Shorts</h2>

            <p>
              Add photos of your shorts (Max 10 items)
            </p>

          </div>

          <div className="shorts-count">
            {images.length} / 10 Items Added
          </div>

        </section>


        {/* CAMERA + GALLERY */}
        <section className="shorts-upload-options">

          {/* CAMERA */}
          <label className="upload-option">

            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleCamera}
              hidden
            />

            <div className="upload-icon">
              📷
            </div>

            <span>Camera</span>

          </label>


          {/* GALLERY */}
          <label className="upload-option">

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleGallery}
              hidden
            />

            <div className="upload-icon">
              🖼️
            </div>

            <span>Gallery</span>

          </label>

        </section>


        {/* UPLOADED SHORTS */}
        <section className="uploaded-shorts">

          <h2>Your Uploaded Shorts</h2>

          <p className="upload-hint">
            Tap on image to preview • Long press to remove
          </p>


          <div className="shorts-images">

            {images.map((image, index) => (

              <div
                className="short-image-card"
                key={index}
              >

                <img
                  src={image}
                  alt={`Shorts ${index + 1}`}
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

              <label className="add-more-card">

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGallery}
                  hidden
                />

                <div className="add-more-icon">
                  ↑
                </div>

                <strong>Add More</strong>

                <span>Up to 10 items</span>

              </label>

            )}

          </div>

        </section>


        {/* NOTES */}
        <section className="shorts-notes">

          <h2>
            Notes <span>(Optional)</span>
          </h2>

          <textarea
            value={notes}
            onChange={(e) => {
              if (e.target.value.length <= 200) {
                setNotes(e.target.value);
              }
            }}
            placeholder="Add any special instructions..."
          />

          <div className="character-count">
            {notes.length}/200
          </div>

        </section>


        {/* DONE */}
        <button
          className="shorts-done-button"
          onClick={handleDone}
        >

          <div className="done-check">
            ✓
          </div>

          <div>
            <strong>Done</strong>

            <span>
              Save & Add Other Clothes
            </span>
          </div>

        </button>

      </main>

    </div>
  );
}

export default ShortsUpload;