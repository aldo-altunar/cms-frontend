// Token de administración del CMS. Vive solo en sessionStorage de esta pestaña:
// nunca se incrusta en el código ni en variables NEXT_PUBLIC_*.
const STORAGE_KEY = 'cms-admin-token';
const CHANGE_EVENT = 'cms-admin-token-updated';

export function getAdminToken() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

export function getServerAdminToken() {
  return null;
}

function writeAdminToken(token) {
  try {
    if (token) {
      window.sessionStorage.setItem(STORAGE_KEY, token);
    } else {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Si el almacenamiento de sesión está bloqueado, la sesión dura hasta recargar.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function setAdminToken(token) {
  writeAdminToken(token);
}

export function clearAdminToken() {
  writeAdminToken(null);
}

export function subscribeAdminToken(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  return () => window.removeEventListener(CHANGE_EVENT, callback);
}
