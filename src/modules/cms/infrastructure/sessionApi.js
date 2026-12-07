import { requestJson } from '@/shared/http/httpClient';

export const sessionApi = {
  // Comprueba una contraseña antes de guardarla en la sesión.
  checkAdminSession(token) {
    return requestJson('/auth/session', {
      token,
      cache: 'no-store',
      errorMessage: 'No se pudo comprobar la contraseña'
    });
  }
};
