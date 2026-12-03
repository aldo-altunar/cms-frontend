export const CMS_TARGETS = {
  LANDING: 'landing',
  BLOG: 'blog',
  STATIC: 'static',
  METRICS: 'metrics'
};

export const TARGET_LABELS = {
  landing: 'Landing Page',
  blog: 'Dev-Blog',
  static: 'Páginas',
  metrics: 'Estadísticas'
};

export function formatTime(isoDate) {
  return new Date(isoDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

const LOADING = { state: 'loading', label: 'Conectando…' };
const ONLINE = { state: 'online', label: 'Conexión lista' };
const OFFLINE = { state: 'offline', label: 'Sin conexión' };

export function resolveConnection({ target, postsSource, landingSource, siteSource, siteCatalogSource, metricsState }) {
  if (target === CMS_TARGETS.LANDING) {
    if (landingSource === 'loading') return LOADING;
    if (landingSource === 'api') return ONLINE;
    return landingSource === 'fallback' ? { state: 'offline', label: 'Sin conexión: usando copia de este navegador' } : OFFLINE;
  }
  if (target === CMS_TARGETS.STATIC) {
    if (siteSource === 'loading' || siteCatalogSource === 'loading') return LOADING;
    return siteSource === 'api' && siteCatalogSource === 'api' ? ONLINE : OFFLINE;
  }
  if (target === CMS_TARGETS.METRICS) {
    if (metricsState.error) return OFFLINE;
    if (metricsState.updatedAt) return { state: 'online', label: `Actualizado a las ${formatTime(metricsState.updatedAt)}` };
    return LOADING;
  }
  if (postsSource === 'loading') return LOADING;
  return postsSource === 'api' ? ONLINE : OFFLINE;
}
