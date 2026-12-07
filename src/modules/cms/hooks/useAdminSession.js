'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { SESSION_MESSAGES, SESSION_STATUS, describeLoginError } from '@/modules/cms/domain/adminSession';
import { EMPTY_NOTICE, notice } from '@/modules/cms/domain/notices';
import {
  clearAdminToken,
  getAdminToken,
  getServerAdminToken,
  setAdminToken,
  subscribeAdminToken
} from '@/shared/http/adminToken';
import { apiClient } from '@/shared/http/apiClient';

const subscribeNothing = () => () => {};
const isClient = () => true;
const isServer = () => false;

export function useAdminSession() {
  const token = useSyncExternalStore(subscribeAdminToken, getAdminToken, getServerAdminToken);
  const hydrated = useSyncExternalStore(subscribeNothing, isClient, isServer);
  const [verifiedToken, setVerifiedToken] = useState(null);
  const [feedback, setFeedback] = useState(EMPTY_NOTICE);
  const [pending, setPending] = useState(false);

  // Al recargar la pestaña se vuelve a comprobar el token guardado en la sesión.
  useEffect(() => {
    if (!token || token === verifiedToken) return undefined;
    let cancelled = false;
    apiClient.checkAdminSession(token).then(
      () => {
        if (!cancelled) setVerifiedToken(token);
      },
      (error) => {
        if (cancelled) return;
        if (error?.isNetworkError) {
          // Sin conexión no se puede comprobar; el panel mostrará sus propios avisos de conexión.
          setVerifiedToken(token);
          return;
        }
        clearAdminToken();
        setFeedback(notice.error(describeLoginError(error, { stored: true })));
      }
    );
    return () => {
      cancelled = true;
    };
  }, [token, verifiedToken]);

  const login = useCallback(async (password) => {
    const candidate = password.trim();
    if (!candidate) {
      setFeedback(notice.error(SESSION_MESSAGES.empty));
      return;
    }
    setPending(true);
    setFeedback(notice.pending(SESSION_MESSAGES.checking));
    try {
      await apiClient.checkAdminSession(candidate);
      setVerifiedToken(candidate);
      setAdminToken(candidate);
      setFeedback(EMPTY_NOTICE);
    } catch (error) {
      setFeedback(notice.error(describeLoginError(error)));
    } finally {
      setPending(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearAdminToken();
    setVerifiedToken(null);
    setFeedback(notice.info(SESSION_MESSAGES.loggedOut));
  }, []);

  let status = SESSION_STATUS.CHECKING;
  if (hydrated && !token) status = SESSION_STATUS.LOCKED;
  if (hydrated && token && token === verifiedToken) status = SESSION_STATUS.OPEN;

  return { status, feedback, pending, login, logout };
}
