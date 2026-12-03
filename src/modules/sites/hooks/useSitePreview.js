'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/shared/http/apiClient';

const PREVIEW_DEBOUNCE_MS = 180;

export function useSitePreview({ enabled, payload }) {
  const [html, setHtml] = useState('');
  const [state, setState] = useState('idle');
  const serializedPayload = JSON.stringify(payload);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    const timer = window.setTimeout(() => {
      if (!active) return;
      setState('loading');
      apiClient.previewSite(JSON.parse(serializedPayload)).then((previewHtml) => {
        if (!active) return;
        setHtml(previewHtml);
        setState('ready');
      }).catch(() => {
        if (!active) return;
        setHtml('');
        setState('error');
      });
    }, PREVIEW_DEBOUNCE_MS);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [enabled, serializedPayload]);

  return { html, state };
}
