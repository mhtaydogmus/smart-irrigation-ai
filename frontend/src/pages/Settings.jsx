
import { useState } from "react";

import {
  Settings as SettingsIcon,
  Server,
  Camera,
  BrainCircuit,
  Wifi,
  RefreshCw,
  ShieldCheck,
  Info,
  CheckCircle,
  AlertTriangle,
  LoaderCircle
} from "lucide-react";

import { checkBackend } from "../services/api";
import DosageRulesPanel from "../components/DosageRulesPanel";
import ConfidenceThresholdControl from "../components/ConfidenceThresholdControl";

function Settings({ minConfidence = 0.5, onMinConfidenceChange = () => {} }) {

  const [connection, setConnection] = useState("unknown");
  const [message, setMessage] = useState("");
  const [checking, setChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState(null);

  async function testConnection() {

    setChecking(true);
    setMessage("");

    try {

      const response = await checkBackend();

      setConnection("connected");
      setMessage(response.message);

    } catch (error) {

      setConnection("disconnected");
      setMessage(error.message);

    } finally {

      setChecking(false);
      setLastChecked(new Date().toLocaleString());

    }
  }

  return (
    <div className="settings-page">

      <div className="welcome-banner">

        <div>
          <span>SYSTEM CONFIGURATION</span>
          <h2>System Settings</h2>
          <p>
            Monitor backend connectivity
            and system configuration.
          </p>
        </div>

        <SettingsIcon size={90} />

      </div>

      <div className="dashboard-grid">

        <section className="panel">

          <div className="panel-header">
            <h2>Backend Configuration</h2>
            <Server size={22} />
          </div>

          <div className="form-group">

            <label>Backend Server</label>

            <input
              type="text"
              value="http://localhost:8080"
              readOnly
            />

            <small>
              Configured through the Vite proxy.
            </small>

          </div>

          <div className="detail-row">
            <span>Framework</span>
            <strong>Spring Boot</strong>
          </div>

          <div className="detail-row">
            <span>API Version</span>
            <strong>v1</strong>
          </div>

          <div className="detail-row">
            <span>Communication</span>
            <strong>REST API</strong>
          </div>

          <div className="detail-row">
            <span>Connection Status</span>

            <strong className={`connection-${connection}`}>
              {checking
                ? "Checking..."
                : connection === "connected"
                  ? "Connected"
                  : connection === "disconnected"
                    ? "Disconnected"
                    : "Not tested"}
            </strong>

          </div>

          <div className="detail-row">
            <span>Last Connection Test</span>
            <strong>{lastChecked || "—"}</strong>
          </div>

          <button
            className="primary-button"
            onClick={testConnection}
            disabled={checking}
          >

            {checking ? (
              <LoaderCircle
                size={20}
                className="spinner"
              />
            ) : (
              <RefreshCw size={20} />
            )}

            {checking
              ? "Testing Connection..."
              : "Test Backend Connection"}

          </button>

          {message && (

            <div
              role="status"
              className={
                connection === "connected"
                  ? "settings-message"
                  : "error-message"
              }
            >

              {connection === "connected" ? (
                <CheckCircle size={20} />
              ) : (
                <AlertTriangle size={20} />
              )}

              <span>{message}</span>

            </div>

          )}

        </section>

        <section className="panel">

          <div className="panel-header">
            <h2>AI Configuration</h2>
            <BrainCircuit size={22} />
          </div>

          <div className="hardware-card">

            <div className="hardware-icon">
              <BrainCircuit size={25} />
            </div>

            <div>
              <h3>Plant Detection Model</h3>
              <p>Computer vision inference</p>
            </div>

          </div>

          <div className="detail-row">
            <span>Model Architecture</span>
            <strong>YOLO</strong>
          </div>

          <div className="detail-row">
            <span>Model File</span>
            <strong>best.pt</strong>
          </div>

          <div className="detail-row">
            <span>AI Service</span>
            <strong>Python / FastAPI</strong>
          </div>

          <div className="detail-row">
            <span>AI Server</span>
            <strong>localhost:8000</strong>
          </div>

          <ConfidenceThresholdControl
            minConfidence={minConfidence}
            onChange={onMinConfidenceChange}
          />

          <div className="warning-message">
            <Info size={20} />
            <span>
              Stored in the database. Results below this
              confidence are shown as Inconclusive, and
              uploaded photos below it send no command
              to the ESP32.
            </span>
          </div>

        </section>

        <section className="panel">

          <div className="panel-header">
            <h2>Camera Configuration</h2>
            <Camera size={22} />
          </div>

          <div className="detail-row">
            <span>Image Source</span>
            <strong>Edge Vision Service</strong>
          </div>

          <div className="detail-row">
            <span>Display Mode</span>
            <strong>Latest Snapshot</strong>
          </div>

          <div className="detail-row">
            <span>Image Format</span>
            <strong>JPEG</strong>
          </div>

          <div className="detail-row">
            <span>Supported Input Modes</span>
            <strong>Folder / Camera</strong>
          </div>

          <div className="detail-row">
            <span>Physical Camera Status</span>
            <strong>Unverified</strong>
          </div>

        </section>

        <section className="panel">

          <div className="panel-header">
            <h2>IoT Configuration</h2>
            <Wifi size={22} />
          </div>

          <div className="detail-row">
            <span>Controller</span>
            <strong>ESP32</strong>
          </div>

          <div className="detail-row">
            <span>Protocol</span>
            <strong>MQTT</strong>
          </div>

          <div className="detail-row">
            <span>Actuator</span>
            <strong>Water Valve</strong>
          </div>

          <div className="detail-row">
            <span>Command Topic</span>
            <strong>FENG497projectSI/greenhouse/user1/command</strong>
          </div>

          <div className="detail-row">
            <span>Physical Device Status</span>
            <strong>Unverified</strong>
          </div>

        </section>

      </div>

      <DosageRulesPanel />

      <section className="panel analysis-info">

        <div className="panel-header">
          <h2>System Information</h2>
          <Info size={22} />
        </div>

        <div className="detail-row">
          <span>Application</span>
          <strong>AgroVision AI</strong>
        </div>

        <div className="detail-row">
          <span>Application Version</span>
          <strong>1.0.0 Prototype</strong>
        </div>

        <div className="detail-row">
          <span>Frontend</span>
          <strong>React + Vite</strong>
        </div>

        <div className="detail-row">
          <span>History Storage</span>
          <strong>PostgreSQL Database</strong>
        </div>

        <div className="detail-row">
          <span>Project Type</span>
          <strong>Smart Agriculture</strong>
        </div>

      </section>

      <div className="settings-notice">

        <ShieldCheck size={24} />

        <div>
          <h3>Configuration & Safety Notice</h3>

          <p>
            Backend and hardware configurations are
            managed by their respective services.
            Verify MQTT simulation mode before testing.
            Connection testing does not initiate
            plant analysis or irrigation.
          </p>
        </div>

      </div>

    </div>
  );
}

export default Settings;
