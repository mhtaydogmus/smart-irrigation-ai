import { useState } from "react";

import {
  Save,
  LoaderCircle,
  CheckCircle,
  AlertTriangle
} from "lucide-react";

import { updateMinConfidence } from "../services/api";

// Edits the minimum confidence stored in the system_settings table.
function ConfidenceThresholdControl({ minConfidence, onChange }) {

  const current = Math.round(minConfidence * 100);

  // null = the user has not typed anything, so show the saved value.
  const [typed, setTyped] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const draft = typed ?? String(current);
  const value = Number(draft);
  const valid = draft !== "" && Number.isInteger(value) && value >= 0 && value <= 100;
  const changed = valid && value !== current;

  async function save() {
    setSaving(true);
    setMessage(null);

    try {
      const updated = await updateMinConfidence(value / 100);
      onChange(updated.minConfidence);
      setTyped(null);
      setMessage({
        type: "success",
        text: `Minimum confidence saved as ${Math.round(updated.minConfidence * 100)}%.`
      });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="detail-row">
        <span>Minimum Confidence</span>

        <div className="threshold-control">
          <input
            type="number"
            min="0"
            max="100"
            step="1"
            className={`rules-input rules-seconds ${valid ? "" : "invalid"}`}
            aria-label="Minimum confidence in percent"
            value={draft}
            onChange={(e) => setTyped(e.target.value)}
          />
          <strong>%</strong>
          <button
            className="rules-save"
            onClick={save}
            disabled={!changed || saving}
            title={valid ? "Save to database" : "Enter a whole number from 0 to 100"}
          >
            {saving
              ? <LoaderCircle size={16} className="spinner" />
              : <Save size={16} />}
            Save
          </button>
        </div>
      </div>

      {message && (
        <div
          role="status"
          className={message.type === "success" ? "settings-message" : "error-message"}
        >
          {message.type === "success"
            ? <CheckCircle size={20} />
            : <AlertTriangle size={20} />}
          <span>{message.text}</span>
        </div>
      )}
    </>
  );
}

export default ConfidenceThresholdControl;
