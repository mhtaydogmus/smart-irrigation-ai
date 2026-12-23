import { useEffect, useState } from "react";

import {
  Database,
  RefreshCw,
  Save,
  LoaderCircle,
  CheckCircle,
  AlertTriangle
} from "lucide-react";

import { getRules, updateRuleValveSec } from "../services/api";

const MAX_VALVE_SEC = 60;

// Dosage rules read from and written to the database (treatment_rules table).
// Each rule is set as valve-open time in seconds, which is what the ESP32 receives.
function DosageRulesPanel() {

  const [rules, setRules] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState(null);

  function applyRules(data) {
    setRules(data);
    setDrafts(Object.fromEntries(
      data.map((rule) => [rule.id, String(rule.valveSec)])
    ));
  }

  function loadRules() {
    setLoading(true);
    setMessage(null);

    return getRules()
      .then(applyRules)
      .catch((error) => setMessage({
        type: "error",
        text: `Rules could not be loaded: ${error.message}`
      }))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    getRules()
      .then(applyRules)
      .catch((error) => setMessage({
        type: "error",
        text: `Rules could not be loaded: ${error.message}`
      }))
      .finally(() => setLoading(false));
  }, []);

  function isValid(draft) {
    const value = Number(draft);
    return draft !== ""
      && Number.isInteger(value)
      && value >= 0
      && value <= MAX_VALVE_SEC;
  }

  async function save(rule) {
    setSavingId(rule.id);
    setMessage(null);

    try {
      const updated = await updateRuleValveSec(
        rule.id,
        Number(drafts[rule.id])
      );

      setRules((previous) =>
        previous.map((r) => (r.id === updated.id ? updated : r))
      );

      setMessage({
        type: "success",
        text: `${updated.diagnosis}: valve time saved as ${updated.valveSec} s. The next scan uses it.`
      });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section className="panel analysis-info">

      <div className="panel-header">
        <h2>Dosage Rules</h2>
        <Database size={22} />
      </div>

      <p className="rules-intro">
        Stored in the PostgreSQL <code>treatment_rules</code> table.
        Each rule sets how many seconds the ESP32 opens the valve.
        The decision engine reads these values on every scan, so a
        change here applies to the next scan without a restart.
      </p>

      <div className="table-container">

        <table className="history-table rules-table">

          <thead>
            <tr>
              <th>Diagnosis</th>
              <th>AI Labels</th>
              <th>ESP32 Command</th>
              <th>Valve Time (s)</th>
              <th>Last Updated</th>
              <th></th>
            </tr>
          </thead>

          <tbody>

            {rules.map((rule) => {
              const draft = drafts[rule.id];
              if (draft === undefined) return null;

              const valid = isValid(draft);
              const changed = draft !== String(rule.valveSec);
              const saving = savingId === rule.id;

              return (
                <tr key={rule.id}>
                  <td><strong>{rule.diagnosis}</strong></td>
                  <td className="rules-labels">{rule.labels.join(", ")}</td>
                  <td><code>{rule.deviceCommand}</code></td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      max={MAX_VALVE_SEC}
                      step="1"
                      className={`rules-input rules-seconds ${valid ? "" : "invalid"}`}
                      aria-label={`${rule.diagnosis} valve time in seconds`}
                      value={draft}
                      onChange={(e) => setDrafts((previous) => ({
                        ...previous,
                        [rule.id]: e.target.value
                      }))}
                    />
                  </td>
                  <td>{new Date(rule.updatedAt).toLocaleString()}</td>
                  <td>
                    <button
                      className="rules-save"
                      onClick={() => save(rule)}
                      disabled={!valid || !changed || savingId !== null}
                      title={valid ? "Save to database" : `Enter a whole number from 0 to ${MAX_VALVE_SEC}`}
                    >
                      {saving
                        ? <LoaderCircle size={16} className="spinner" />
                        : <Save size={16} />}
                      Save
                    </button>
                  </td>
                </tr>
              );
            })}

            {!loading && rules.length === 0 && (
              <tr>
                <td colSpan="6" className="empty-table">
                  No rules found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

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

      <button
        className="primary-button"
        onClick={loadRules}
        disabled={loading}
      >
        {loading
          ? <LoaderCircle size={20} className="spinner" />
          : <RefreshCw size={20} />}
        {loading ? "Loading Rules..." : "Reload From Database"}
      </button>

    </section>
  );
}

export default DosageRulesPanel;
