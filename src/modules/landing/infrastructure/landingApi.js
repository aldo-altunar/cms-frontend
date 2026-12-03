import { ApiError, apiFetch, requestJson } from '@/shared/http/httpClient';
import { LANDING_DEFAULTS, normalizeLandingConfig } from '../domain/landingConfig';
import { hasPendingLanding, readCachedLanding, writeCachedLanding } from './landingStorage';

const DEFAULT_CONFIG_HEADER = 'X-CMS-Config-Default';

async function putLandingConfig(config) {
  const saved = await requestJson('/landing', {
    method: 'PUT',
    body: { config },
    errorMessage: 'No se pudo guardar la página de inicio'
  });
  return normalizeLandingConfig(saved);
}

async function fetchLandingConfig() {
  let response;
  try {
    response = await apiFetch('/landing', { cache: 'no-store' });
  } catch {
    throw new ApiError('No se pudo cargar la Landing Page');
  }
  if (!response.ok) throw new ApiError('No se pudo cargar la Landing Page', { status: response.status });
  return {
    config: normalizeLandingConfig(await response.json()),
    isDefault: response.headers.get(DEFAULT_CONFIG_HEADER) === 'true'
  };
}

function offlineResult(cached) {
  if (cached) return { config: cached, source: 'fallback', pending: hasPendingLanding() };
  return { config: LANDING_DEFAULTS, source: 'unavailable', pending: false };
}

export const landingApi = {
  async getLandingConfig({ allowSync = false } = {}) {
    const cached = readCachedLanding();
    const pending = hasPendingLanding() && Boolean(cached);

    if (pending && allowSync) {
      try {
        const config = await putLandingConfig(cached);
        writeCachedLanding(config, false);
        return { config, source: 'api', synced: true };
      } catch (error) {
        return { config: cached, source: 'fallback', pending: true, syncError: error };
      }
    }

    try {
      const { config: serverConfig, isDefault } = await fetchLandingConfig();
      let config = serverConfig;
      if (allowSync && isDefault && cached) {
        try {
          config = await putLandingConfig(normalizeLandingConfig({ ...serverConfig, ...cached }));
        } catch (error) {
          writeCachedLanding(cached, true);
          return { config: cached, source: 'fallback', pending: true, syncError: error };
        }
      }
      if (!pending) writeCachedLanding(config, false);
      return { config, source: 'api' };
    } catch {
      return offlineResult(cached);
    }
  },

  async saveLandingConfig(configData) {
    const config = normalizeLandingConfig(configData);
    try {
      const saved = await putLandingConfig(config);
      writeCachedLanding(saved, false);
      return { config: saved, source: 'api' };
    } catch (error) {
      if (!(error instanceof ApiError) || !error.isNetworkError) throw error;
      if (!writeCachedLanding(config, true)) {
        throw new ApiError('Sin conexión y el navegador no permitió guardar una copia local.');
      }
      return { config, source: 'fallback', pending: true };
    }
  }
};
