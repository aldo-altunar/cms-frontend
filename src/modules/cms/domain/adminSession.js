export const SESSION_STATUS = {
  CHECKING: 'checking',
  LOCKED: 'locked',
  OPEN: 'open'
};

export const SESSION_MESSAGES = {
  empty: 'Escribe la contraseña de administración.',
  checking: 'Comprobando la contraseña…',
  loggedOut: 'Cerraste la sesión del CMS. Escribe la contraseña para volver a entrar.',
  logoutWithChanges: 'Tienes cambios sin guardar. Si sales ahora, se perderán. ¿Salir del CMS de todos modos?'
};

// Traduce el error al comprobar la contraseña a un texto sin jerga.
export function describeLoginError(error, { stored = false } = {}) {
  const status = error?.status ?? 0;
  if (status === 401) {
    return stored
      ? 'La contraseña guardada en esta pestaña ya no es válida. Escríbela de nuevo.'
      : 'La contraseña no es correcta. Revísala e inténtalo de nuevo.';
  }
  if (status === 0) {
    return 'No hay conexión con el servidor del CMS. Revisa tu conexión e inténtalo de nuevo; si el servidor estaba en reposo, puede tardar hasta un minuto en responder.';
  }
  if (status === 503) {
    const detail = typeof error?.detail === 'string' ? error.detail : '';
    return detail || 'El servidor no está disponible por ahora. Inténtalo de nuevo en unos segundos.';
  }
  return `El servidor tuvo un problema (error ${status}). Inténtalo de nuevo en unos minutos.`;
}
