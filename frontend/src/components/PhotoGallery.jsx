import { useEffect, useRef, useState } from "react";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export default function PhotoGallery({ onAnalyze, loading }) {
  const inputRef = useRef(null);
  const [photos, setPhotos] = useState([]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => () => photos.forEach((photo) => URL.revokeObjectURL(photo.url)), [photos]);

  function loadFiles(fileList) {
    const images = Array.from(fileList).filter((file) => IMAGE_TYPES.has(file.type));
    setPhotos(images.map((file) => ({ file, url: URL.createObjectURL(file) })));
    setSelected(null);
    setMessage(images.length ? `${images.length} ${images.length === 1 ? "photo" : "photos"} found.` : "No JPEG, PNG or WebP photos found in this selection.");
  }

  return (
    <section className="photo-gallery" aria-labelledby="gallery-title">
      <div className="gallery-heading">
        <div><h3 id="gallery-title">Photo Gallery</h3><p>Choose a folder or drag photos here.</p></div>
        <label className="gallery-folder-button">
          Choose Folder
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple
            webkitdirectory="" hidden onChange={(event) => { loadFiles(event.target.files); event.target.value = ""; }} />
        </label>
      </div>
      <div className="gallery-drop" onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => { event.preventDefault(); loadFiles(event.dataTransfer.files); }}>
        {photos.length === 0 ? <p>Photos from the folder you choose appear here.</p> : (
          <div className="gallery-grid">
            {photos.map((photo, index) => (
              <button type="button" className={`gallery-item ${selected === index ? "selected" : ""}`}
                key={`${photo.file.name}-${photo.file.lastModified}-${index}`}
                onClick={() => setSelected(index)} aria-pressed={selected === index}>
                <img src={photo.url} alt="" /><span title={photo.file.webkitRelativePath || photo.file.name}>{photo.file.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="gallery-note" role="status">{message || "The browser can only access the folder you choose."}</p>
      <button type="button" className="primary-button" disabled={selected === null || loading}
        onClick={() => onAnalyze(photos[selected].file)}>Analyze Selected Photo</button>
      <p className="gallery-note">Browsing photos stored on the server is not available yet.</p>
    </section>
  );
}
