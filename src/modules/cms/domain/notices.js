export const NOTICE_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  PENDING: 'pending',
  INFO: 'info'
};

export const EMPTY_NOTICE = { message: '', type: '', link: null };

export const PUBLIC_LINKS = {
  home: { href: '/', label: 'Ver página de inicio ↗' },
  blog: { href: '/blog', label: 'Ver Dev-Blog ↗' }
};

export const notice = {
  success: (message, link = null) => ({ message, type: NOTICE_TYPES.SUCCESS, link }),
  error: (message) => ({ message, type: NOTICE_TYPES.ERROR, link: null }),
  warning: (message, link = null) => ({ message, type: NOTICE_TYPES.WARNING, link }),
  pending: (message) => ({ message, type: NOTICE_TYPES.PENDING, link: null }),
  info: (message, link = null) => ({ message, type: NOTICE_TYPES.INFO, link })
};

function detailText(detail) {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = Array.isArray(item?.loc) ? item.loc[item.loc.length - 1] : '';
        return field ? `${field}: ${item.msg}` : item?.msg;
      })
      .filter(Boolean)
      .join('; ');
  }
  return '';
}

export function describeError(error, action) {
  const status = error?.status ?? 0;
  if (status === 0) {
    return `${action}: no hay conexión con el servidor del CMS. No se guardó nada; revisa la conexión e inténtalo de nuevo.`;
  }
  if (status === 401) {
    return `${action}: la contraseña de administración ya no es válida. No se guardó nada; pulsa «Salir del CMS» y vuelve a entrar.`;
  }
  if (status === 503) {
    const detail = detailText(error.detail);
    return `${action}: el servidor no está disponible por ahora${detail ? ` (${detail})` : ''}. No se guardó nada; inténtalo de nuevo en unos segundos.`;
  }
  if (status === 404) {
    return `${action}: el elemento ya no existe (quizá se eliminó en otra pestaña). Actualiza la página.`;
  }
  if (status === 422 || status === 400) {
    const detail = detailText(error.detail);
    return `${action}: el servidor rechazó los datos${detail ? ` (${detail})` : ''}. No se guardó nada; revisa los campos.`;
  }
  return `${action}: el servidor tuvo un problema (error ${status}). No se guardó nada; inténtalo de nuevo en unos minutos.`;
}

export function hasSameContent(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}
