import { useEffect, useState } from "react";

import {
  Radio,
  RefreshCw,
  LoaderCircle,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft
} from "lucide-react";

import { getDeviceEvents } from "../services/api";

const EVENT_LABELS = {
  SCAN_COMMAND: "Scan command",
  MANUAL_STOP: "Manual stop",
  TEST_COMMAND: "Test command",
  ESP32_STATUS: "ESP32 status"
};

// Messages exchanged with the ESP32, from the device_events table.
function DeviceEventsPanel() {

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    setError("");

    return getDeviceEvents()
      .then(setEvents)
      .catch((err) => setError(`Device log could not be loaded: ${err.message}`))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    getDeviceEvents()
      .then(setEvents)
      .catch((err) => setError(`Device log could not be loaded: ${err.message}`))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="panel analysis-info">

      <div className="panel-header">
        <h2>Device Log</h2>
        <Radio size={22} />
      </div>

      <p className="rules-intro">
        Every command sent to the ESP32 and every status message it sent
        back, newest first. Stored in the <code>device_events</code> table.
      </p>

      <div className="table-container">

        <table className="history-table">

          <thead>
            <tr>
              <th>Time</th>
              <th>Direction</th>
              <th>Event</th>
              <th>Message</th>
              <th>MQTT Status</th>
              <th>Scan</th>
            </tr>
          </thead>

          <tbody>

            {events.map((event) => (
              <tr key={event.id}>
                <td>{new Date(event.createdAt).toLocaleString()}</td>
                <td>
                  <span className="event-direction">
                    {event.direction === "OUTBOUND"
                      ? <><ArrowUpRight size={15} /> To ESP32</>
                      : <><ArrowDownLeft size={15} /> From ESP32</>}
                  </span>
                </td>
                <td>{EVENT_LABELS[event.eventType] || event.eventType}</td>
                <td><code className="event-payload">{event.payload}</code></td>
                <td>
                  {event.mqttStatus ? (
                    <span className={`device-status mqtt-${event.mqttStatus.toLowerCase()}`}>
                      {event.mqttStatus}
                    </span>
                  ) : "—"}
                </td>
                <td>{event.scanId ? `#${event.scanId}` : "—"}</td>
              </tr>
            ))}

            {!loading && !error && events.length === 0 && (
              <tr>
                <td colSpan={6} className="empty-table">
                  No device messages recorded yet.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {error && (
        <div role="alert" className="error-message">
          <AlertTriangle size={20} />
          <span>{error}</span>
        </div>
      )}

      <button
        className="primary-button"
        onClick={load}
        disabled={loading}
      >
        {loading
          ? <LoaderCircle size={20} className="spinner" />
          : <RefreshCw size={20} />}
        {loading ? "Loading..." : "Refresh Device Log"}
      </button>

    </section>
  );
}

export default DeviceEventsPanel;
