'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/shared/http/apiClient';

const REFRESH_INTERVAL_MS = 30000;
const INITIAL_METRICS = {
  total_posts: 0,
  published_posts: 0,
  total_sites: 0,
  total_activities: 0,
  navigation_views: 0,
  top_pages: [],
  recent_activity: []
};

const updatedState = () => ({ loading: false, error: '', updatedAt: new Date().toISOString() });
const failedState = (error) => (previous) => ({ ...previous, loading: false, error });

export function useMetrics({ active }) {
  const [metrics, setMetrics] = useState(INITIAL_METRICS);
  const [metricsState, setMetricsState] = useState({ loading: false, error: '', updatedAt: '' });

  const applyMetricsResult = useCallback((result) => {
    if (result.status === 'fulfilled') {
      setMetrics((previous) => ({ ...previous, ...result.value }));
      setMetricsState(updatedState());
    } else {
      setMetricsState(failedState('No se pudieron cargar las estadísticas: no hay conexión con el servidor del CMS.'));
    }
  }, []);

  const refreshMetrics = useCallback(async () => {
    setMetricsState((previous) => ({ ...previous, loading: true, error: '' }));
    try {
      const freshMetrics = await apiClient.getMetrics();
      setMetrics((previous) => ({ ...previous, ...freshMetrics }));
      setMetricsState(updatedState());
      return freshMetrics;
    } catch {
      setMetricsState(failedState('No se pudieron actualizar las estadísticas: no hay conexión con el servidor del CMS.'));
      return null;
    }
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const initialLoadId = window.setTimeout(() => void refreshMetrics(), 0);
    const intervalId = window.setInterval(() => void refreshMetrics(), REFRESH_INTERVAL_MS);
    return () => {
      window.clearTimeout(initialLoadId);
      window.clearInterval(intervalId);
    };
  }, [active, refreshMetrics]);

  return { metrics, metricsState, refreshMetrics, applyMetricsResult };
}
