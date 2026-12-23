
import {
  Droplets,
  Timer,
  Cpu,
  Activity,
  Leaf,
  Wifi,
  CheckCircle,
  ShieldCheck,
  AlertTriangle,
  Clock
} from "lucide-react";

function Irrigation({ result, minConfidence = 0.5 }) {

  const uncertain = result && result.confidence < minConfidence;

  const irrigationRequired = result
    ? result.dosageMl > 0
    : null;

  const mqttStatus = result?.mqttStatus ?? "—";

  const mqttDescriptions = {
    PUBLISHED: "Command published to MQTT",
    SIMULATED: "Simulation mode — no physical irrigation",
    SKIPPED: "No irrigation command sent",
    FAILED: "Command transmission failed"
  };

  const condition = !result
    ? "Awaiting scan"
    : uncertain
      ? "Inconclusive"
      : result.stressDetected
        ? "Stress Detected"
        : "Healthy";

  const stats = [
    {
      title: "Recommended Water",
      value: result ? `${result.dosageMl} mL` : "—",
      icon: Droplets,
      description: "Backend water recommendation"
    },
    {
      title: "Valve Duration",
      value: result ? `${result.valveSec} sec` : "—",
      icon: Timer,
      description: "Recommended opening time"
    },
    {
      title: "Irrigation Decision",
      value: !result
        ? "Pending"
        : irrigationRequired
          ? "Required"
          : "Not required",
      icon: Activity,
      description: "Latest backend decision"
    },
    {
      title: "MQTT Status",
      value: mqttStatus,
      icon: Wifi,
      description: "Command dispatch status"
    }
  ];

  return (
    <div className="irrigation-page">

      <div className="welcome-banner irrigation-banner">
        <div>
          <span>INTELLIGENT WATER MANAGEMENT</span>
          <h2>Smart Irrigation</h2>
          <p>
            Optimize water usage based on
            AI-powered plant health analysis.
          </p>
        </div>

        <Droplets size={90} />
      </div>

      <div className="stats-grid">

        {stats.map((stat) => (
          <div className="stat-card" key={stat.title}>

            <div className="stat-icon water-icon">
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
            <h2>Irrigation Decision</h2>
            <Droplets size={22} />
          </div>

          <div
            className={
              uncertain || irrigationRequired
                ? "diagnosis diagnosis-warning"
                : "diagnosis"
            }
          >

            {!result ? (
              <Clock size={28} />
            ) : uncertain || irrigationRequired ? (
              <AlertTriangle size={28} />
            ) : (
              <CheckCircle size={28} />
            )}

            <div>
              <h3>
                {!result
                  ? "Awaiting Plant Analysis"
                  : irrigationRequired
                    ? "Irrigation Recommended"
                    : "No Irrigation Required"}
              </h3>

              <p>
                {result?.diagnosis ||
                  "Start a scan from the Overview page."}
              </p>
            </div>

          </div>

          {uncertain && (
            <div className="warning-message">
              <AlertTriangle size={20} />
              <span>
                Low AI confidence. Verify the diagnosis
                before applying irrigation.
              </span>
            </div>
          )}

          <div className="detail-row">
            <span>Plant Condition</span>
            <strong>{condition}</strong>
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
            <span>AI Confidence</span>
            <strong>
              {result
                ? `${(result.confidence * 100).toFixed(1)}%`
                : "—"}
            </strong>
          </div>

          <div className="detail-row">
            <span>Recommended Dosage</span>
            <strong>
              {result ? `${result.dosageMl} mL` : "—"}
            </strong>
          </div>

          <div className="detail-row">
            <span>Valve Opening Time</span>
            <strong>
              {result ? `${result.valveSec} seconds` : "—"}
            </strong>
          </div>

          <div className="detail-row">
            <span>Decision Source</span>
            <strong>Backend Decision Engine</strong>
          </div>

        </section>

        <section className="panel">

          <div className="panel-header">
            <h2>Hardware & Communication</h2>
            <Cpu size={22} />
          </div>

          <div className="hardware-card">

            <div className="hardware-icon">
              <Cpu size={28} />
            </div>

            <div>
              <h3>ESP32 Controller</h3>
              <p>IoT irrigation control unit</p>
            </div>

            <span className="device-status">
              Unverified
            </span>

          </div>

          <div className="hardware-card">

            <div className="hardware-icon">
              <Wifi size={28} />
            </div>

            <div>
              <h3>MQTT Communication</h3>
              <p>Latest command dispatch</p>
            </div>

            <span
              className={`device-status mqtt-${mqttStatus.toLowerCase()}`}
            >
              {mqttStatus}
            </span>

          </div>

          <div className="hardware-card">

            <div className="hardware-icon">
              <Droplets size={28} />
            </div>

            <div>
              <h3>Water Valve</h3>
              <p>Physical irrigation actuator</p>
            </div>

            <span className="device-status">
              Unverified
            </span>

          </div>

          {result && (
            <div className="mqtt-notice">
              <Wifi size={20} />
              <p>
                {mqttDescriptions[mqttStatus] ||
                  "Unknown command status"}
              </p>
            </div>
          )}

        </section>

      </div>

      <section className="panel analysis-info">

        <div className="panel-header">
          <h2>Latest MQTT Command</h2>
          <Activity size={22} />
        </div>

        <div className="detail-row">
          <span>Dispatch Status</span>
          <strong>{mqttStatus}</strong>
        </div>

        <div className="detail-row">
          <span>Analysis Time</span>
          <strong>
            {result
              ? new Date(result.capturedAt).toLocaleString()
              : "—"}
          </strong>
        </div>

        <div className="mqtt-payload">
          <span>COMMAND PAYLOAD</span>

          <pre>
            {result?.mqttPayload ||
              "No command data available"}
          </pre>
        </div>

      </section>

      <section className="panel analysis-info">

        <div className="panel-header">
          <h2>Automated Irrigation Workflow</h2>
          <ShieldCheck size={22} />
        </div>

        <div className="workflow">

          <div className="workflow-step">
            <div className="workflow-icon">
              <Leaf size={26} />
            </div>
            <h3>1. Plant Analysis</h3>
            <p>Detect plant stress using AI</p>
          </div>

          <span className="workflow-arrow">→</span>

          <div className="workflow-step">
            <div className="workflow-icon">
              <Activity size={26} />
            </div>
            <h3>2. Decision Engine</h3>
            <p>Calculate irrigation requirements</p>
          </div>

          <span className="workflow-arrow">→</span>

          <div className="workflow-step">
            <div className="workflow-icon">
              <Wifi size={26} />
            </div>
            <h3>3. MQTT Command</h3>
            <p>Process irrigation command</p>
          </div>

          <span className="workflow-arrow">→</span>

          <div className="workflow-step">
            <div className="workflow-icon">
              <Droplets size={26} />
            </div>
            <h3>4. Irrigation</h3>
            <p>Physical actuator execution</p>
          </div>

        </div>

      </section>

    </div>
  );
}

export default Irrigation;
