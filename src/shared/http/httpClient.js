import { getAdminToken } from './adminToken';

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, detail = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }

  get isNetworkError() {
    return this.status === 0;
  }
}

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`;
}

// Si hay sesión de administración, cada petición lleva el token en Authorization.
// `token` permite probar una contraseña antes de guardarla.
export function apiFetch(path, { method = 'GET', body, cache, token = getAdminToken() } = {}) {
  const headers = {};
  const init = { method, headers };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cache) init.cache = cache;
  return fetch(apiUrl(path), init);
}

async function readDetail(response) {
  try {
    const data = await response.json();
    return data?.detail ?? null;
  } catch {
    return null;
  }
}

export async function requestJson(path, { errorMessage, ...options } = {}) {
  let response;
  try {
    response = await apiFetch(path, options);
  } catch {
    throw new ApiError(errorMessage);
  }
  if (!response.ok) {
    throw new ApiError(errorMessage, { status: response.status, detail: await readDetail(response) });
  }
  return response.json();
}
