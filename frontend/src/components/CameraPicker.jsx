import { useEffect, useRef, useState } from "react";
import { Camera, X } from "lucide-react";

function describeError(err) {
  switch (err.name) {
    case "NotAllowedError":
      return "Camera access was denied. Allow it in the browser settings.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "Camera not found. Check that it is plugged in.";
    case "NotReadableError":
      return "The camera is being used by another application.";
    default:
      return `Camera could not be opened: ${err.message}`;
  }
}

const STORAGE_KEY = "agrovision-device-camera";

async function listCameras() {
  const devices = (await navigator.mediaDevices?.enumerateDevices()) ?? [];
  // Until the user grants access, browsers list cameras without an id.
  return devices.filter(
    (device) => device.kind === "videoinput" && device.deviceId
  );
}

function stopStream(stream) {
  stream?.getTracks().forEach((track) => track.stop());
}

// Live preview from any camera connected to this computer (built-in or USB).
// The captured photo is handed to onCapture as a JPEG File.
function CameraPicker({ disabled, onCapture, onError }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  // Only the latest open request may set the stream; older ones are discarded.
  const requestRef = useRef(0);

  const [open, setOpen] = useState(false);
  const [starting, setStarting] = useState(false);
  const [cameras, setCameras] = useState([]);
  // Remembered in this browser, so the camera only has to be chosen once.
  const [selectedId, setSelectedId] = useState(
    () => localStorage.getItem(STORAGE_KEY) ?? ""
  );

  function rememberCamera(deviceId) {
    setSelectedId(deviceId);
    localStorage.setItem(STORAGE_KEY, deviceId);
  }

  // Release the camera when leaving the page.
  useEffect(() => {
    return () => {
      requestRef.current += 1;
      stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, []);

  // Keep the list current when a USB camera is plugged in or removed.
  useEffect(() => {
    const refresh = () => {
      listCameras().then(setCameras).catch(() => {});
    };

    refresh();
    navigator.mediaDevices?.addEventListener("devicechange", refresh);
    return () =>
      navigator.mediaDevices?.removeEventListener("devicechange", refresh);
  }, []);

  function closeCamera() {
    requestRef.current += 1;
    stopStream(streamRef.current);
    streamRef.current = null;
    setStarting(false);
    setOpen(false);
  }

  async function startCamera(deviceId) {
    // Browsers only expose cameras on localhost or HTTPS.
    if (!navigator.mediaDevices?.getUserMedia) {
      onError("Camera access requires localhost or HTTPS.");
      return;
    }

    const request = ++requestRef.current;
    stopStream(streamRef.current);
    streamRef.current = null;
    setStarting(true);
    onError("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          ...(deviceId && { deviceId: { exact: deviceId } }),
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      if (request !== requestRef.current) {
        stopStream(stream);
        return;
      }

      streamRef.current = stream;
      const [track] = stream.getVideoTracks();
      track.addEventListener("ended", () => {
        if (streamRef.current === stream) {
          closeCamera();
          onError("The camera was disconnected.");
        }
      });

      videoRef.current.srcObject = stream;
      rememberCamera(track.getSettings().deviceId ?? deviceId ?? "");
      setOpen(true);

      // Camera names are only available after permission is granted.
      const found = await listCameras();
      if (request === requestRef.current) setCameras(found);
    } catch (err) {
      if (request !== requestRef.current) return;
      closeCamera();
      // Forget a camera that is gone, so the next try uses the default one.
      if (err.name === "OverconstrainedError") rememberCamera("");
      onError(describeError(err));
    } finally {
      if (request === requestRef.current) setStarting(false);
    }
  }

  function capture() {
    const video = videoRef.current;

    if (!video?.videoWidth) {
      onError("The camera image is not ready yet.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);

    closeCamera();

    canvas.toBlob((blob) => {
      if (!blob) {
        onError("The photo could not be captured.");
        return;
      }

      onCapture(new File([blob], "camera.jpg", { type: "image/jpeg" }));
    }, "image/jpeg", 0.9);
  }

  // Browsers hide the camera list until access is allowed, so ask for it here.
  async function findCameras() {
    if (!navigator.mediaDevices?.getUserMedia) {
      onError("Camera access requires localhost or HTTPS.");
      return;
    }

    setStarting(true);
    onError("");

    try {
      if (!open) {
        stopStream(await navigator.mediaDevices.getUserMedia({ video: true }));
      }
      setCameras(await listCameras());
    } catch (err) {
      onError(describeError(err));
    } finally {
      setStarting(false);
    }
  }

  function selectCamera(deviceId) {
    if (open) {
      startCamera(deviceId);
    } else {
      rememberCamera(deviceId);
    }
  }

  return (
    <div className="camera-picker">
      <div className="camera-select">
        <label htmlFor="device-camera">This device&apos;s camera</label>
        <select
          id="device-camera"
          className="filter-select"
          value={selectedId}
          onChange={(event) => selectCamera(event.target.value)}
          disabled={disabled || starting}
        >
          {!cameras.some((camera) => camera.deviceId === selectedId) && (
            <option value={selectedId}>
              {!selectedId
                ? "Default camera"
                : cameras.length
                  ? "Saved camera (not connected)"
                  : "Saved camera"}
            </option>
          )}
          {cameras.map((camera, index) => (
            <option key={camera.deviceId} value={camera.deviceId}>
              {camera.label || `Camera ${index + 1}`}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="camera-detect"
          onClick={findCameras}
          disabled={disabled || starting}
        >
          Find Cameras
        </button>
      </div>

      {!open && (
        <>
          <button
            type="button"
            className="primary-button"
            onClick={() => startCamera(selectedId)}
            disabled={disabled || starting}
          >
            <Camera size={20} />
            {starting ? "Opening Camera..." : "Use This Device's Camera"}
          </button>
          <p className="button-hint">
            Shows a live preview before capturing. Your camera choice is remembered.
          </p>
        </>
      )}

      <div className="camera-live" hidden={!open}>
        <video
          ref={videoRef}
          className="captured-image"
          autoPlay
          playsInline
          muted
        />

        <button
          type="button"
          className="primary-button"
          onClick={capture}
          disabled={disabled || starting}
        >
          <Camera size={20} />
          Capture & Analyze
        </button>

        <button
          type="button"
          className="camera-close"
          onClick={closeCamera}
        >
          <X size={18} />
          Close Camera
        </button>
      </div>
    </div>
  );
}

export default CameraPicker;
