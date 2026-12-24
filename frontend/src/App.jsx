
import { useState, useEffect, useRef} from "react";

import {
  Sprout,
  LayoutDashboard,
  UserRound,
  House,
  Leaf,
  Droplets,
  History,
  Settings,
  Camera,
  BrainCircuit,
  Timer,
  Bell,
  ScanLine,
  Activity,
  AlertTriangle,
  LoaderCircle
} from "lucide-react";

import PhotoGallery from "./components/PhotoGallery";
import Account from "./pages/Account";
import Greenhouses from "./pages/Greenhouses";
import PlantHealth from "./pages/PlantHealth";
import Irrigation from "./pages/Irrigation";
import HistoryPage from "./pages/History";
import SettingsPage from "./pages/Settings";

import {
  takeSnapshot,
  analyzeImage,
  getLatestImageUrl,
  getScanHistory,
  getSettings
} from "./services/api";

import "./App.css";

function App() {

  const videoRef = useRef(null);
const streamRef = useRef(null);
const [cameraOpen, setCameraOpen] = useState(false);

  const [activePage, setActivePage] = useState("Overview");

  const [result, setResult] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
// Scan history comes from the database (scan_results table).
const [records, setRecords] = useState([]);

// Below this confidence a result is "Inconclusive" (system_settings table).
const [minConfidence, setMinConfidence] = useState(0.5);

useEffect(() => {
  getSettings()
    .then((settings) => setMinConfidence(settings.minConfidence))
    .catch((error) => console.error("Settings could not be loaded:", error));
}, []);

function refreshHistory() {
  return getScanHistory()
    .then(setRecords)
    .catch((error) => console.error("History could not be loaded:", error));
}

useEffect(() => {
  getScanHistory()
    .then(setRecords)
    .catch((error) => console.error("History could not be loaded:", error));
}, []);


  async function handleSnapshot() {

    if (loading) return;

    setLoading(true);
    setError("");

    try {

      const data = await takeSnapshot();

      setResult(data);
      setImageUrl(getLatestImageUrl());

      refreshHistory();

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);

    }
  }
  // Kamera açıldığında görüntüyü video alanına bağla.
useEffect(() => {
  if (cameraOpen && videoRef.current) {
    videoRef.current.srcObject = streamRef.current;
  }
}, [cameraOpen]);

// Sayfa kapanırken kamerayı serbest bırak.
useEffect(() => {
  return () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
  };
}, []);

async function openCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true
    });

    streamRef.current = stream;
    setCameraOpen(true);
    setError("");
  } catch (err) {
    setError(`Kamera açılamadı: ${err.message}`);
  }
}

function closeCamera() {
  streamRef.current?.getTracks().forEach((track) => track.stop());
  streamRef.current = null;
  setCameraOpen(false);
}

function captureCamera() {
  const video = videoRef.current;

  if (!video || !video.videoWidth) {
    setError("Kamera görüntüsü henüz hazır değil.");
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const context = canvas.getContext("2d");
  context.drawImage(video, 0, 0);

  canvas.toBlob((blob) => {
    if (!blob) {
      setError("Fotoğraf çekilemedi.");
      return;
    }

    const file = new File([blob], "camera.jpg", {
      type: "image/jpeg"
    });

    // Mevcut fotoğraf yükleme fonksiyonunu kullan.
    handleImageUpload({
      target: {
        files: [file],
        value: ""
      }
    });
  }, "image/jpeg", 0.9);

  closeCamera();
}
  async function handleImageUpload(event) {
  const file = event.target.files?.[0];

  // Aynı dosya tekrar seçilebilsin.
  event.target.value = "";

  if (!file || loading) return;

  if (!file.type.startsWith("image/")) {
    setError("Lütfen bir fotoğraf seçin.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setError("Fotoğraf 5 MB'tan küçük olmalı.");
    return;
  }

  setLoading(true);
  setError("");

  try {
    const data = await analyzeImage(file);

    setResult(data);
    setImageUrl(getLatestImageUrl());

    refreshHistory();
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}
  const confidence = result
    ? (result.confidence * 100).toFixed(1)
    : null;

  const uncertain = result && result.confidence < minConfidence;

  const condition = !result
    ? "Awaiting scan"
    : uncertain
      ? "Inconclusive"
      : result.stressDetected
        ? "Stress Detected"
        : "Healthy";

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Seralarım", icon: House },
    { name: "Hesabım", icon: UserRound },
    { name: "Plant Health", icon: Leaf },
    { name: "Irrigation", icon: Droplets },
    { name: "History", icon: History },
    { name: "Settings", icon: Settings }
  ];

  const stats = [
    {
      title: "Plant Condition",
      value: condition,
      icon: Leaf,
      description: "Latest analysis"
    },
    {
      title: "AI Confidence",
      value: result ? `${confidence}%` : "—",
      icon: BrainCircuit,
      description: "Model prediction"
    },
    {
      title: "Water Dosage",
      value: result ? `${result.dosageMl} mL` : "—",
      icon: Droplets,
      description: "Backend recommendation"
    },
    {
      title: "Valve Duration",
      value: result ? `${result.valveSec} sec` : "—",
      icon: Timer,
      description: "Recommended duration"
    }
  ];

  return (
    <div className="app">

      <aside className="sidebar">

        <div className="logo">
          <Sprout size={32} />

          <div>
            <h2>AgroVision AI</h2>
            <p>Smart Irrigation</p>
          </div>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={
                activePage === item.name
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => setActivePage(item.name)}
            >
              <item.icon size={20} />
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Activity size={18} />
          <span>
            {loading
              ? "Analyzing..."
              : result
                ? "Scan received"
                : "Awaiting scan"}
          </span>
        </div>

      </aside>

      <main className="main-content">

        <header className="header">
          <div>
            <h1>{activePage}</h1>
            <p>AI-Powered Plant Monitoring System</p>
          </div>

          <div className="header-actions">
            <Bell size={22} />
            <div className="avatar">AV</div>
          </div>
        </header>

        {activePage === "Overview" ? (
          <>

            <div className="welcome-banner">
              <div>
                <span>SMART AGRICULTURE</span>
                <h2>Grow smarter, not harder.</h2>
                <p>
                  Monitor plant health and optimize
                  irrigation with artificial intelligence.
                </p>
              </div>

              <Sprout size={90} />
            </div>

            <div className="stats-grid">
              {stats.map((stat) => (
                <div
                  className="stat-card"
                  key={stat.title}
                >
                  <div className="stat-icon">
                    <stat.icon size={24} />
                  </div>

                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>
                  <small>{stat.description}</small>
                </div>
              ))}
            </div>

            <div className="dashboard-grid">

              <section className="panel">

                <div className="panel-header">
                  <h2>Latest Plant Image</h2>
                  <Camera size={22} />
                </div>

                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Latest analyzed plant"
                    className="captured-image"
                    onError={() => {
                      setImageUrl("");
                      setError("Plant image could not be loaded.");
                    }}
                  />
                ) : (
                  <div className="image-placeholder">
                    <Camera size={48} />
                    <p>No image loaded yet</p>
                  </div>
                )}

                {result && (
                  <p className="capture-info">
                    {result.fileName}
                    {" · "}
                    {result.imageWidth} × {result.imageHeight}
                  </p>
                )}

                <button
                  className="primary-button"
                  onClick={handleSnapshot}
                  disabled={loading}
                >
                  {loading ? (
                    <LoaderCircle
                      size={20}
                      className="spinner"
                    />
                  ) : (
                    <ScanLine size={20} />
                  )}

                  {loading
                    ? "Analyzing Plant..."
                    : "Take New Snapshot"}
                </button>
                <PhotoGallery loading={loading} onAnalyze={(file) => handleImageUpload({ target: { files: [file], value: "" } })} />
                <label className="primary-button" style={{ marginTop: "12px" }}>
  Fotoğraf seç

  <input
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={handleImageUpload}
    disabled={loading}
    hidden
  />
</label>
<button
  type="button"
  className="primary-button"
  onClick={openCamera}
  disabled={loading || cameraOpen}
  style={{ marginTop: "12px" }}
>
  Kamerayı aç
</button>

{cameraOpen && (
  <div style={{ marginTop: "16px" }}>
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      style={{
        width: "100%",
        maxHeight: "360px",
        background: "#111",
        objectFit: "contain"
      }}
    />

    <button
      type="button"
      className="primary-button"
      onClick={captureCamera}
      disabled={loading}
      style={{ marginTop: "12px" }}
    >
      Fotoğraf çek ve analiz et
    </button>

    <button
      type="button"
      onClick={closeCamera}
      style={{ marginLeft: "12px" }}
    >
      Kamerayı kapat
    </button>
  </div>
)}

                {error && (
                  <div className="error-message" role="alert">
                    <AlertTriangle size={19} />
                    <span>{error}</span>
                  </div>
                )}

              </section>

              <section className="panel">

                <div className="panel-header">
                  <h2>AI Diagnosis</h2>
                  <BrainCircuit size={22} />
                </div>

                <div
                  className={
                    uncertain || result?.stressDetected
                      ? "diagnosis diagnosis-warning"
                      : "diagnosis"
                  }
                >

                  <Leaf size={26} />

                  <div>
                    <h3>{condition}</h3>
                    <p>
                      {result
                        ? result.diagnosis
                        : "Start a scan to analyze the plant."}
                    </p>
                  </div>

                </div>

                {uncertain && (
                  <div className="warning-message">
                    <AlertTriangle size={20} />
                    <span>
                      Low confidence. The diagnosis
                      requires further verification.
                    </span>
                  </div>
                )}

                <div className="detail-row">
                  <span>Stress Detected</span>
                  <strong>
                    {result
                      ? result.stressDetected ? "Yes" : "No"
                      : "—"}
                  </strong>
                </div>

                <div className="detail-row">
                  <span>Stress Type</span>
                  <strong>
                    {result
                      ? result.stressType.replaceAll("_", " ")
                      : "—"}
                  </strong>
                </div>

                <div className="detail-row">
                  <span>Confidence</span>
                  <strong>
                    {result ? `${confidence}%` : "—"}
                  </strong>
                </div>

                <div className="detail-row">
                  <span>Inference Source</span>
                  <strong>
                    {result?.inferenceSource ?? "—"}
                  </strong>
                </div>

                <div className="detail-row">
                  <span>MQTT Status</span>
                  <strong>
                    {result?.mqttStatus ?? "—"}
                  </strong>
                </div>

                <div className="detail-row">
                  <span>Irrigation Recommended</span>
                  <strong>
                    {result
                      ? result.dosageMl > 0 ? "Yes" : "No"
                      : "—"}
                  </strong>
                </div>

                <div className="detail-row">
                  <span>Last Scan</span>
                  <strong>
                    {result
                      ? new Date(result.capturedAt)
                          .toLocaleString()
                      : "—"}
                  </strong>
                </div>

              </section>

            </div>

          </>

        ) : (

          <>

            {activePage === "Seralarım" && <Greenhouses />}

            {activePage === "Hesabım" && <Account />}

            {activePage === "Plant Health" && (
              <PlantHealth
                result={result}
                imageUrl={imageUrl}
                loading={loading}
                error={error}
                onSnapshot={handleSnapshot}
                minConfidence={minConfidence}
              />
            )}

            {activePage === "Irrigation" && (
              <Irrigation result={result} minConfidence={minConfidence} />
            )}

            {activePage === "History" && (
              <HistoryPage records={records} minConfidence={minConfidence} />
            )}

            {activePage === "Settings" && (
              <SettingsPage
                minConfidence={minConfidence}
                onMinConfidenceChange={setMinConfidence}
              />
            )}

          </>

        )}

      </main>

    </div>
  );
}

export default App;
