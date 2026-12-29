import { useEffect, useState } from "react";

import {
  detectGreenhouseCameras,
  getSettings,
  updateGreenhouseCamera
} from "../services/api";

// Chooses which camera of the greenhouse computer is used for scans.
// Saved in the system_settings table, so it only has to be set once.
function GreenhouseCameraSelect({ disabled, onError }) {
  const [selected, setSelected] = useState(null);
  const [cameras, setCameras] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getSettings()
      .then((settings) => setSelected(settings.greenhouseCameraIndex ?? null))
      .catch((error) => console.error("Settings could not be loaded:", error));
  }, []);

  async function run(action) {
    setBusy(true);
    onError("");
    try {
      await action();
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const detect = () =>
    run(async () => setCameras(await detectGreenhouseCameras()));

  const select = (index) =>
    run(async () => {
      const settings = await updateGreenhouseCamera(index);
      setSelected(settings.greenhouseCameraIndex ?? null);
    });

  // Keep the saved camera in the list even before detection or if unplugged.
  const indexes = new Set((cameras ?? []).map((camera) => camera.index));
  if (selected !== null) indexes.add(selected);
  const options = [...indexes].sort((a, b) => a - b);

  return (
    <div className="greenhouse-camera">
      <div className="camera-select">
        <label htmlFor="greenhouse-camera">Greenhouse camera</label>
        <select
          id="greenhouse-camera"
          className="filter-select"
          value={selected ?? ""}
          onChange={(event) =>
            select(event.target.value === "" ? null : Number(event.target.value))
          }
          disabled={disabled || busy}
        >
          <option value="">Default camera</option>
          {options.map((index) => (
            <option key={index} value={index}>
              Camera {index}
              {cameras && !cameras.some((camera) => camera.index === index)
                ? " (not found)"
                : ""}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="camera-detect"
          onClick={detect}
          disabled={disabled || busy}
        >
          {busy ? "Please wait..." : "Find Cameras"}
        </button>
      </div>

      {cameras?.length === 0 && (
        <p className="button-hint">No cameras found on the greenhouse computer.</p>
      )}

      {cameras?.length > 0 && (
        <div className="camera-previews">
          {cameras.map((camera) => (
            <figure
              key={camera.index}
              className={camera.index === selected ? "selected" : ""}
            >
              <img
                src={`data:image/jpeg;base64,${camera.previewBase64}`}
                alt={`Preview from camera ${camera.index}`}
              />
              <figcaption>Camera {camera.index}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

export default GreenhouseCameraSelect;
