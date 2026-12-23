
import { useState } from "react";

import DeviceEventsPanel from "../components/DeviceEventsPanel";

import {
  History as HistoryIcon,
  Droplets,
  BrainCircuit,
  ScanLine,
  Leaf,
  Download,
  Search,
  FileSearch,
  AlertTriangle
} from "lucide-react";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function History({ records = [], minConfidence = 0.5 }) {

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  function formatCondition(record) {
    if (record.confidence < minConfidence) {
      return "Inconclusive";
    }

    return record.stressType
      .replaceAll("_", " ")
      .replace(/\b\w/g, (char) =>
        char.toUpperCase()
      );
  }

  const historyRecords = records.map((record, index) => ({
    id: `${record.capturedAt}-${index}`,
    date: new Date(record.capturedAt).toLocaleString(),
    shortDate: new Date(record.capturedAt)
      .toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }),
    fileName: record.fileName,
    condition: formatCondition(record),
    diagnosis: record.diagnosis,
    confidence: Number(
      (record.confidence * 100).toFixed(1)
    ),
    water: record.dosageMl,
    duration: record.valveSec,
    // Scans saved before the mqtt_status column existed have no status.
    mqtt: record.mqttStatus || "UNRECORDED",
    inferenceSource: record.inferenceSource,
    imageUrl: record.imageUrl
  }));

  const conditions = [
    ...new Set(
      historyRecords.map((record) => record.condition)
    )
  ];

  const filteredRecords = historyRecords
    .filter((record) => {

      const searchText = [
        record.condition,
        record.diagnosis,
        record.date,
        record.fileName,
        record.mqtt
      ].join(" ").toLowerCase();

      const matchesSearch = searchText.includes(
        search.toLowerCase()
      );

      const matchesFilter =
        filter === "All" ||
        record.condition === filter;

      return matchesSearch && matchesFilter;

    })
    .reverse();

  const totalWater = historyRecords.reduce(
    (total, record) => total + record.water,
    0
  );

  const averageConfidence = historyRecords.length
    ? historyRecords.reduce(
        (total, record) =>
          total + record.confidence,
        0
      ) / historyRecords.length
    : null;

  const healthyCount = historyRecords.filter(
    (record) => record.condition === "Healthy"
  ).length;

  const uncertainCount = historyRecords.filter(
    (record) => record.condition === "Inconclusive"
  ).length;

  const stats = [
    {
      title: "Total Scans",
      value: historyRecords.length,
      icon: ScanLine,
      description: "Recorded plant analyses"
    },
    {
      title: "Healthy Results",
      value: healthyCount,
      icon: Leaf,
      description: "Results above confidence threshold"
    },
    {
      title: "Recommended Water",
      value: `${totalWater} mL`,
      icon: Droplets,
      description: "Total recommended dosage"
    },
    {
      title: "Average Confidence",
      value: averageConfidence === null
        ? "—"
        : `${averageConfidence.toFixed(1)}%`,
      icon: BrainCircuit,
      description: "AI prediction confidence"
    }
  ];

  function exportCSV() {

    const headers = [
      "Date",
      "File Name",
      "Condition",
      "Diagnosis",
      "Confidence (%)",
      "Recommended Water (mL)",
      "Valve Duration (sec)",
      "MQTT Status",
      "Inference Source"
    ];

    const rows = filteredRecords.map((record) => [
      record.date,
      record.fileName,
      record.condition,
      record.diagnosis,
      record.confidence,
      record.water,
      record.duration,
      record.mqtt,
      record.inferenceSource
    ]);

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replaceAll('"', '""')}"`;
    };

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "agrovision-analysis-history.csv";

    document.body.appendChild(link);

    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="history-page">

      <div className="welcome-banner">

        <div>
          <span>DATA & ANALYTICS</span>
          <h2>Analysis History</h2>
          <p>
            Track historical plant health results
            and irrigation recommendations.
          </p>
        </div>

        <HistoryIcon size={90} />

      </div>

      <div className="stats-grid">

        {stats.map((stat) => (
          <div className="stat-card" key={stat.title}>

            <div className="stat-icon">
              <stat.icon size={24} />
            </div>

            <p>{stat.title}</p>
            <h2>{stat.value}</h2>
            <small>{stat.description}</small>

          </div>
        ))}

      </div>

      {uncertainCount > 0 && (
        <div className="warning-message">
          <AlertTriangle size={20} />
          <span>
            {uncertainCount} analysis result(s) have
            low confidence and require verification.
          </span>
        </div>
      )}

      {historyRecords.length > 0 ? (

        <div className="dashboard-grid">

          <section className="panel">

            <div className="panel-header">
              <h2>Water Dosage History</h2>
              <Droplets size={22} />
            </div>

            <ResponsiveContainer
              width="100%"
              height={260}
            >
              <BarChart data={historyRecords}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5ebe3"
                />

                <XAxis
                  dataKey="shortDate"
                  fontSize={11}
                />

                <YAxis fontSize={11} unit=" mL" />

                <Tooltip
                  formatter={(value) => [
                    `${value} mL`,
                    "Recommended Water"
                  ]}
                />

                <Bar
                  dataKey="water"
                  fill="#4d9563"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>
            </ResponsiveContainer>

          </section>

          <section className="panel">

            <div className="panel-header">
              <h2>AI Confidence Trend</h2>
              <BrainCircuit size={22} />
            </div>

            <ResponsiveContainer
              width="100%"
              height={260}
            >
              <AreaChart data={historyRecords}>

                <defs>

                  <linearGradient
                    id="confidenceGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >

                    <stop
                      offset="5%"
                      stopColor="#39794d"
                      stopOpacity={0.35}
                    />

                    <stop
                      offset="95%"
                      stopColor="#39794d"
                      stopOpacity={0}
                    />

                  </linearGradient>

                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5ebe3"
                />

                <XAxis
                  dataKey="shortDate"
                  fontSize={11}
                />

                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  fontSize={11}
                />

                <Tooltip
                  formatter={(value) => [
                    `${value}%`,
                    "AI Confidence"
                  ]}
                />

                <Area
                  type="monotone"
                  dataKey="confidence"
                  stroke="#39794d"
                  strokeWidth={3}
                  fill="url(#confidenceGradient)"
                  dot={{ r: 4 }}
                />

              </AreaChart>
            </ResponsiveContainer>

          </section>

        </div>

      ) : (

        <section className="panel empty-history">

          <FileSearch size={48} />

          <h3>No analysis records yet</h3>

          <p>
            Start a scan from Overview or Plant Health
            to create your first record.
          </p>

        </section>

      )}

      <section className="panel analysis-info">

        <div className="panel-header">

          <h2>Analysis Records</h2>

          <button
            className="secondary-button"
            onClick={exportCSV}
            disabled={filteredRecords.length === 0}
          >
            <Download size={17} />
            Export CSV
          </button>

        </div>

        <div className="history-toolbar">

          <div className="search-box">

            <Search size={18} />

            <input
              type="text"
              placeholder="Search records..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <select
            className="filter-select"
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value)
            }
          >

            <option value="All">
              All Conditions
            </option>

            {conditions.map((condition) => (
              <option
                key={condition}
                value={condition}
              >
                {condition}
              </option>
            ))}

          </select>

        </div>

        <div className="table-container">

          <table className="history-table">

            <thead>
              <tr>
                <th>Date</th>
                <th>Image</th>
                <th>Condition</th>
                <th>Model Diagnosis</th>
                <th>Confidence</th>
                <th>Water Dosage</th>
                <th>Valve Duration</th>
                <th>MQTT Status</th>
                <th>Source</th>
              </tr>
            </thead>

            <tbody>

              {filteredRecords.map((record) => (
                <tr key={record.id}>

                  <td>{record.date}</td>
                  <td>
                    <div className="history-image">
                      {record.imageUrl ? (
                        <a href={record.imageUrl} target="_blank" rel="noreferrer">
                          <img
                            src={record.imageUrl}
                            alt={`Scan ${record.fileName}`}
                            loading="lazy"
                          />
                        </a>
                      ) : (
                        <span className="history-image-missing">No photo</span>
                      )}
                      <span>{record.fileName}</span>
                    </div>
                  </td>

                  <td>

                    <span
                      className={
                        record.condition === "Healthy"
                          ? "status-healthy"
                          : "status-stress"
                      }
                    >
                      {record.condition}
                    </span>

                  </td>

                  <td>{record.diagnosis}</td>

                  <td>
                    <span
                      className={
                        record.confidence < minConfidence * 100
                          ? "low-confidence"
                          : ""
                      }
                    >
                      {record.confidence}%
                    </span>
                  </td>

                  <td>{record.water} mL</td>
                  <td>{record.duration} sec</td>

                  <td>
                    <span
                      className={
                        `device-status mqtt-${record.mqtt.toLowerCase()}`
                      }
                    >
                      {record.mqtt}
                    </span>
                  </td>

                  <td>{record.inferenceSource}</td>

                </tr>
              ))}

              {filteredRecords.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="empty-table"
                  >
                    No matching records found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        <p className="table-footer">
          Showing {filteredRecords.length} of{" "}
          {historyRecords.length} records.
          Stored in the PostgreSQL database.
        </p>

      </section>

      <DeviceEventsPanel />

    </div>
  );
}

export default History;
