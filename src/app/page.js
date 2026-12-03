'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/shared/ui/Navbar';
import LandingContent from '@/modules/landing/ui/LandingContent';
import { apiClient } from '@/shared/http/apiClient';
import { LANDING_DEFAULTS, normalizeLandingConfig } from '@/modules/landing/domain/landingConfig';

export default function LandingPage() {
  const [config, setConfig] = useState(LANDING_DEFAULTS);

  useEffect(() => {
    let active = true;
    const refreshConfig = () => {
      apiClient.getLandingConfig().then(({ config: nextConfig }) => {
        if (active) setConfig(normalizeLandingConfig(nextConfig));
      });
    };

    refreshConfig();
    const intervalId = window.setInterval(refreshConfig, 5000);
    window.addEventListener('storage', refreshConfig);
    window.addEventListener('cms-landing-updated', refreshConfig);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('storage', refreshConfig);
      window.removeEventListener('cms-landing-updated', refreshConfig);
    };
  }, []);

  useEffect(() => {
    void apiClient.recordActivity('navigation_view', '/');
  }, []);

  return (
    <>
      <Navbar />
      <LandingContent config={normalizeLandingConfig(config)} />
      <footer className="footer">
        <div className="container">
          <p>&copy; 2026 Aldo Cruz Altunar — Arquitectura Jamstack (Next.js + FastAPI).</p>
        </div>
      </footer>
    </>
  );
}
