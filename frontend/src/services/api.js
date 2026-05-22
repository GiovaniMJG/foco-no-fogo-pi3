export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function getToken() {
  return localStorage.getItem("foco_no_fogo_token");
}

export function getUsuario() {
  const raw = localStorage.getItem("foco_no_fogo_usuario");
  return raw ? JSON.parse(raw) : null;
}

export function salvarSessao({ token, usuario }) {
  localStorage.setItem("foco_no_fogo_token", token);
  localStorage.setItem("foco_no_fogo_usuario", JSON.stringify(usuario));
}

export function sair() {
  localStorage.removeItem("foco_no_fogo_token");
  localStorage.removeItem("foco_no_fogo_usuario");
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    const message = data?.error || data || "Erro na requisição";
    throw new Error(message);
  }

  return data;
}
