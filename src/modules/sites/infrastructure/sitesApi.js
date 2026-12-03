import { apiUrl, requestJson } from '@/shared/http/httpClient';

export const sitesApi = {
  async getSites(status = 'all') {
    const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    const sites = await requestJson(`/sites${query}`, { cache: 'no-store', errorMessage: 'Error al cargar sitios estaticos' });
    if (!Array.isArray(sites)) throw new Error('La API devolvio una lista de sitios invalida');
    return { sites, source: 'api' };
  },

  async getSiteTemplates() {
    const templates = await requestJson('/sites/templates', {
      cache: 'no-store',
      errorMessage: 'No se pudo cargar el catalogo de plantillas'
    });
    if (!Array.isArray(templates)) throw new Error('La API devolvio un catalogo de plantillas invalido');
    return templates;
  },

  async previewSite(siteData) {
    const result = await requestJson('/sites/preview', {
      method: 'POST',
      body: siteData,
      cache: 'no-store',
      errorMessage: 'No se pudo generar la vista previa'
    });
    if (typeof result.html !== 'string') throw new Error('La API devolvio una vista previa invalida');
    return result.html;
  },

  createSite(siteData) {
    return requestJson('/sites', { method: 'POST', body: siteData, errorMessage: 'No se pudo crear la plantilla' });
  },

  updateSite(siteId, siteData) {
    return requestJson(`/sites/${siteId}`, { method: 'PUT', body: siteData, errorMessage: 'No se pudo actualizar la plantilla' });
  },

  deleteSite(siteId) {
    return requestJson(`/sites/${siteId}`, { method: 'DELETE', errorMessage: 'No se pudo eliminar la plantilla' });
  },

  generateIndexHtml(siteId) {
    return requestJson(`/sites/${siteId}/generate-html`, { method: 'POST', errorMessage: 'No se pudo generar index.html' });
  },

  getStaticSiteBundle(siteId) {
    return requestJson(`/sites/${siteId}/static-bundle`, {
      cache: 'no-store',
      errorMessage: 'No se pudo generar el sitio estatico'
    });
  },

  getIndexHtmlUrl(siteId) {
    return apiUrl(`/sites/${siteId}/index.html`);
  }
};
