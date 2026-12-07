'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SESSION_STATUS } from '@/modules/cms/domain/adminSession';
import { useTheme } from '@/shared/hooks/useTheme';
import FeedbackBanner from './FeedbackBanner';

export default function AdminLogin({ session }) {
  useTheme();
  const [password, setPassword] = useState('');
  const checking = session.status === SESSION_STATUS.CHECKING;

  const handleSubmit = (event) => {
    event.preventDefault();
    void session.login(password);
  };

  return (
    <div className="cms-layout cms-login-layout">
      <main className="cms-login-card" aria-labelledby="cms-login-title">
        <p className="cms-login-brand">
          AldoAltunar<span>.dev</span> <span className="cms-badge">CMS</span>
        </p>
        <h1 id="cms-login-title">Entrar al CMS</h1>

        {checking ? (
          <p className="cms-login-status" role="status">
            Comprobando la sesión…
          </p>
        ) : (
          <form className="cms-login-form" onSubmit={handleSubmit} noValidate>
            <p className="cms-field-hint">
              Escribe la contraseña de administración para editar el contenido. Se olvida al cerrar esta pestaña.
            </p>
            <div className="form-group">
              <label htmlFor="cms-admin-password">Contraseña</label>
              <input
                id="cms-admin-password"
                type="password"
                className="form-control"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={session.pending}
                required
              />
            </div>
            <FeedbackBanner feedback={session.feedback} />
            <button type="submit" className="btn btn-primary cms-login-submit" disabled={session.pending}>
              {session.pending ? 'Comprobando…' : 'Entrar'}
            </button>
          </form>
        )}

        <Link href="/" className="cms-login-public">
          Ver el sitio público
        </Link>
      </main>
    </div>
  );
}
