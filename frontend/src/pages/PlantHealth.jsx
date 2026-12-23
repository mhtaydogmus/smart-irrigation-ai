
import {
  Camera,
  Leaf,
  BrainCircuit,
  ScanLine,
  Activity,
  AlertTriangle,
  LoaderCircle
} from "lucide-react";

function PlantHealth({
  result,
  imageUrl,
  loading,
  error,
  onSnapshot,
  minConfidence = 0.5
}) {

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

  return (
    <div className="plant-health-page">

      <div className="welcome-banner">
        <div>
          <span>COMPUTER VISION</span>
          <h2>Plant Health Analysis</h2>
          <p>
            Detect plant stress using artificial
            intelligence and image analysis.
          </p>
        </div>

        <Leaf size={90} />
      </div>

      <div className="dashboard-grid">

        <section className="panel">

          <div className="panel-header">
            <h2>Plant Observation</h2>
            <Camera size={22} />
          </div>

          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Analyzed plant"
              className="captured-image"
            />
          ) : (
            <div className="image-placeholder plant-camera">
              <Camera size={55} />
              <p>No image captured yet</p>
            </div>
          )}

          {result && (
            <p className="capture-info">
              {result.fileName}
            </p>
          )}

          <button
            className="primary-button"
            onClick={onSnapshot}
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
              : "Capture & Analyze"}
          </button>

          {error && (
            <div className="error-message" role="alert">
              <AlertTriangle size={20} />
              <span>{error}</span>
            </div>
          )}

        </section>

        <section className="panel">

          <div className="panel-header">
            <h2>Detection Results</h2>
            <BrainCircuit size={22} />
          </div>

          <div
            className={
              uncertain || result?.stressDetected
                ? "diagnosis diagnosis-warning"
                : "diagnosis"
            }
          >
            <Leaf size={28} />

            <div>
              <h3>{condition}</h3>
              <p>
                {result?.diagnosis ||
                  "No analysis available"}
              </p>
            </div>
          </div>

          {uncertain && (
            <div className="warning-message">
              <AlertTriangle size={20} />
              <span>
                Low confidence. Further
                verification is required.
              </span>
            </div>
          )}

          <div className="confidence-section">

            <div className="detail-row">
              <span>AI Confidence</span>
              <strong>
                {result ? `${confidence}%` : "—"}
              </strong>
            </div>

            <div className="confidence-track">
              <div
                className="confidence-fill"
                style={{
                  width: `${confidence || 0}%`,
                  background: uncertain
                    ? "#d5a044"
                    : "#39794d"
                }}
              />
            </div>

          </div>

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
            <span>AI Model</span>
            <strong>YOLO</strong>
          </div>

          <div className="detail-row">
            <span>Inference Source</span>
            <strong>
              {result?.inferenceSource ?? "—"}
            </strong>
          </div>

          <div className="detail-row">
            <span>Recommended Water</span>
            <strong>
              {result ? `${result.dosageMl} mL` : "—"}
            </strong>
          </div>

        </section>

      </div>

      <section className="panel analysis-info">

        <div className="panel-header">
          <h2>Analysis Information</h2>
          <Activity size={22} />
        </div>

        <div className="detail-row">
          <span>Analysis Status</span>
          <strong>
            {loading
              ? "Analyzing"
              : result
                ? "Completed"
                : "Awaiting scan"}
          </strong>
        </div>

        <div className="detail-row">
          <span>Last Scan</span>
          <strong>
            {result
              ? new Date(result.capturedAt).toLocaleString()
              : "—"}
          </strong>
        </div>

        <div className="detail-row">
          <span>Image Resolution</span>
          <strong>
            {result
              ? `${result.imageWidth} × ${result.imageHeight}`
              : "—"}
          </strong>
        </div>

        <div className="detail-row">
          <span>Image Size</span>
          <strong>
            {result
              ? `${(result.imageSizeBytes / 1024).toFixed(1)} KB`
              : "—"}
          </strong>
        </div>

      </section>

    </div>
  );
}

export default PlantHealth;
