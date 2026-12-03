'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/shared/hooks/useTheme';

export default function Navbar() {
  const pathname = usePathname();
  const [theme, toggleTheme] = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="container nav-content">
        <Link href="/" className="brand">
          AldoAltunar<span>.dev</span>
        </Link>

        <nav aria-label="Navegación principal">
          <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
            <li>
              <Link href="/" className={pathname === '/' ? 'active' : ''} onClick={() => setMenuOpen(false)}>
                Inicio
              </Link>
            </li>
            <li>
              <Link href="/#sobre-mi" onClick={() => setMenuOpen(false)}>
                Sobre mí
              </Link>
            </li>
            <li>
              <Link href="/blog" className={pathname === '/blog' ? 'active' : ''} onClick={() => setMenuOpen(false)}>
                Dev-Blog
              </Link>
            </li>
            <li>
              <Link href="/#contacto" onClick={() => setMenuOpen(false)}>
                Contacto
              </Link>
            </li>
          </ul>
        </nav>

        <div className="nav-controls">
          <button
            type="button"
            onClick={toggleTheme}
            className="theme-btn"
            aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          >
            {theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}
          </button>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>
    </header>
  );
}
