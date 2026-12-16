import { showError } from "./swal";

// MongoDB APIs ke liye chhota helper.
// Har call JSON bhejti hai, ghalti ho to server ka error message throw karti hai
// aur SweetAlert se bhi dikhata hai (except GET list — wo page khud handling karta hai).
async function apiFetch(path, options = {}, { silent = false } = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data?.error || `Request fail ho gayi (${res.status})`;
    if (!silent) {
      showError("Kuch ghalat ho gaya", message);
    }
    throw new Error(message);
  }
  return data;
}

export function apiList(path) {
  return apiFetch(path, {}, { silent: true });
}

export function apiCreate(path, body) {
  return apiFetch(path, { method: "POST", body: JSON.stringify(body) });
}

export function apiUpdate(path, body) {
  return apiFetch(path, { method: "PUT", body: JSON.stringify(body) });
}

export function apiDelete(path, id) {
  return apiFetch(`${path}?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
