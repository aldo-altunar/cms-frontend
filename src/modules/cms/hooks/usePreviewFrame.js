'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { notice } from '../domain/notices';

export function usePreviewFrame({ setFeedback }) {
  const [mode, setMode] = useState('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const shellRef = useRef(null);

  useEffect(() => {
    const syncFullscreenState = () => {
      setIsFullscreen(document.fullscreenElement === shellRef.current);
    };
    const exitFullscreenOnEscape = (event) => {
      if (
        event.key !== 'Escape' ||
        !document.fullscreenElement ||
        document.fullscreenElement !== shellRef.current ||
        typeof document.exitFullscreen !== 'function'
      ) return;
      document.exitFullscreen().catch((error) => {
        console.error('No se pudo salir de pantalla completa con Escape.', error);
        setFeedback(notice.error('El navegador no permitió salir de pantalla completa.'));
      });
    };
    document.addEventListener('fullscreenchange', syncFullscreenState);
    document.addEventListener('keydown', exitFullscreenOnEscape);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreenState);
      document.removeEventListener('keydown', exitFullscreenOnEscape);
    };
  }, [setFeedback]);

  const toggleFullscreen = useCallback(async () => {
    const shell = shellRef.current;
    if (!shell) {
      setFeedback(notice.error('No se encontró el contenedor de vista previa.'));
      return;
    }
    try {
      if (document.fullscreenElement === shell) {
        await document.exitFullscreen();
      } else {
        if (document.fullscreenElement) await document.exitFullscreen();
        await shell.requestFullscreen();
      }
    } catch (error) {
      console.error('No se pudo cambiar la vista previa a pantalla completa.', error);
      setFeedback(notice.error('El navegador no permitió activar pantalla completa para la vista previa.'));
    }
  }, [setFeedback]);

  return { mode, setMode, isFullscreen, shellRef, toggleFullscreen };
}
