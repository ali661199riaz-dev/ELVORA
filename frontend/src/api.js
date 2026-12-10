// Every call to the backend goes through this file.
const TOKEN_KEY = "elvora_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

async function request(method, path, body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  let res;
  try {
    res = await fetch("/api" + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch (e) {
    throw new Error("Cannot reach the server. Please check that the backend is running.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    /* empty response */
  }
  if (!res.ok) {
    const err = new Error((data && data.error) || "Request failed (" + res.status + ")");
    err.status = res.status;
    throw err;
  }
  return data;
}

// Turns { a: 1, b: "", c: null } into "?a=1"
export function qs(params) {
  const p = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") p.set(k, v);
  });
  const s = p.toString();
  return s ? "?" + s : "";
}

export const api = {
  get: (path) => request("GET", path),
  post: (path, body) => request("POST", path, body || {}),
  put: (path, body) => request("PUT", path, body || {}),
  patch: (path, body) => request("PATCH", path, body || {}),
  del: (path) => request("DELETE", path),
};

// Uploads one product photo and returns its address (for example "/uploads/ab12.jpg")
export async function uploadImage(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Please choose a JPG, PNG or WEBP photo");
  if (file.size > 4 * 1024 * 1024) throw new Error("This photo is bigger than 4 MB");
  let res;
  try {
    res = await fetch("/api/uploads", {
      method: "POST",
      headers: { "Content-Type": file.type, Authorization: "Bearer " + getToken() },
      body: file,
    });
  } catch (e) {
    throw new Error("Cannot reach the server. Please check that the backend is running.");
  }
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    /* empty */
  }
  if (!res.ok) throw new Error((data && data.error) || "Upload failed");
  return data.url;
}
