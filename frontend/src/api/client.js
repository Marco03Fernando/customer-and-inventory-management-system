export const API_BASE = "http://localhost/intern-project/backend";

export async function apiFetch(path, options = {}) {
  let res;

  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: options.method || "GET",
      credentials: "include",
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {}),
      },
      body: options.body,
    });
  } catch (e) {
    // Network error / CORS / server down
    throw new Error(`Network error: ${e.message}`);
  }

  const text = await res.text(); // read raw first (helps debug PHP errors)
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Server returned non-JSON:\n${text.slice(0, 300)}`);
  }

  if (!res.ok) throw new Error(data.message || data.error || "Request failed");

  return data;
}
