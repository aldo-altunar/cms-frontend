import { apiFetch, requestJson } from '@/shared/http/httpClient';

export const metricsApi = {
  async recordActivity(event_name = 'navigation_view', target = '/admin', site_id = null, meta = {}) {
    try {
      await apiFetch('/activity', { method: 'POST', body: { event_name, target, site_id, meta } });
    } catch {
      // La API puede estar sin conexión; el registro de actividad es opcional.
    }
  },

  getMetrics() {
    return requestJson('/metrics', { cache: 'no-store', errorMessage: 'Error al cargar metricas' });
  }
};
