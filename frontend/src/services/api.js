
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
// Seçilen fotoğrafı analiz için backend'e gönderir
export async function analyzeImage(file) {
  const form = new FormData();
  form.append("image", file, "image.jpg");

  const response = await fetch(`${API_BASE}/scans/image`, {
    method: "POST",
    body: form
  });

  return handleResponse(response);
}