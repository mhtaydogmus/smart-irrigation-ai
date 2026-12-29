
const API_BASE = "/api/v1";

async function handleResponse(response) {

  if (!response.ok) {

    const error = await response.json()
      .catch(() => null);

    throw new Error(
      error?.detail ||
      error?.message ||
      `Request failed: ${response.status}`
    );
  }

  return response.json();
}

// Take snapshot and analyze plant

export async function takeSnapshot() {

  const response = await fetch(
    `${API_BASE}/scans/take-snapshot`,
    {
      method: "POST",
      headers: {
        Accept: "application/json"
      }
    }
  );

  return handleResponse(response);
}

// Get the latest plant image

export function getLatestImageUrl() {

  return `${API_BASE}/diagnostics/latest-image?t=${Date.now()}`;
}

// Check backend connection without starting irrigation

export async function checkBackend() {

  const response = await fetch(
    `${API_BASE}/diagnostics/latest-image`,
    {
      method: "GET",
      cache: "no-store"
    }
  );

  if (response.ok) {
    return {
      connected: true,
      message: "Backend connected."
    };
  }

  if (response.status === 404) {

    const error = await response.json()
      .catch(() => null);

    if (error?.title === "No image captured yet") {
      return {
        connected: true,
        message: "Backend connected. No image captured yet."
      };
    }
  }

  throw new Error(
    `Backend connection failed: ${response.status}`
  );
}
// Sends the selected photo to the backend for analysis
export async function analyzeImage(file) {
  const form = new FormData();
  form.append("image", file, file.name || "image.jpg");

  const response = await fetch(`${API_BASE}/scans/image`, {
    method: "POST",
    body: form
  });

  return handleResponse(response);
}
// All saved scans from the database, oldest first
export async function getScanHistory() {
  const response = await fetch(`${API_BASE}/scans/history`, {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });

  return handleResponse(response);
}

// Dosage rules stored in the treatment_rules table
export async function getRules() {
  const response = await fetch(`${API_BASE}/rules`, {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });

  return handleResponse(response);
}

// Changes how many seconds the valve opens for one rule; the next scan uses it
export async function updateRuleValveSec(id, valveSec) {
  const response = await fetch(`${API_BASE}/rules/${id}/valve-sec`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({ valveSec })
  });

  return handleResponse(response);
}

// System-wide settings from the system_settings table
export async function getSettings() {
  const response = await fetch(`${API_BASE}/settings`, {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });

  return handleResponse(response);
}

// minConfidence is a fraction from 0 to 1 (0.6 = 60%)
export async function updateMinConfidence(minConfidence) {
  const response = await fetch(`${API_BASE}/settings/min-confidence`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({ minConfidence })
  });

  return handleResponse(response);
}

// Messages exchanged with the ESP32, newest first
export async function getDeviceEvents(limit = 100) {
  const response = await fetch(`${API_BASE}/device-events?limit=${limit}`, {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });

  return handleResponse(response);
}

// cameraIndex is a camera number on the greenhouse computer, or null for its default
export async function updateGreenhouseCamera(cameraIndex) {
  const response = await fetch(`${API_BASE}/settings/greenhouse-camera`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({ cameraIndex })
  });

  return handleResponse(response);
}

// Cameras on the greenhouse computer, each with a small preview photo (no analysis)
export async function detectGreenhouseCameras() {
  const response = await fetch(`${API_BASE}/cameras`, {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });

  return handleResponse(response);
}
