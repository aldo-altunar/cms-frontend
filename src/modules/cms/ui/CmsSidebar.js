import Link from 'next/link';

function NavButton({ target, activeTarget, onSelect, title, description, children }) {
  return (
    <button
      type="button"
      aria-current={activeTarget === target ? 'page' : undefined}
      onClick={() => onSelect(target, `/admin/${target}`)}
      className={`nav-item ${activeTarget === target ? 'active' : ''}`}
    >
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      {children}
    </button>
  );
}

function CountPill({ count, noun }) {
  return (
    <span className="metric-pill" title={`${count} ${noun}`}>
      <span aria-hidden="true">{count}</span>
      <span className="cms-sr-only">{count} {noun}</span>
    </span>
  );
}

export default function CmsSidebar({
  open,
  onClose,
  activeTarget,
  onSelectTarget,
  postsCount,
  sites,
  selectedSiteId,
  onOpenSite,
  onNewSite,
  canCreateSite,
  theme,
  onToggleTheme,
  onLogout
}) {
  return (
    <>
      {open && (
        <button type="button" className="cms-mobile-backdrop" aria-label="Cerrar menú del CMS" onClick={onClose} />
      )}
      <aside id="cms-navigation-drawer" className={`cms-sidebar ${open ? 'open' : ''}`} aria-label="Navegación del CMS">
        <div className="sidebar-main">
          <div className="cms-brand">
            <Link href="/admin">
              AldoAltunar<span>.dev</span>
            </Link>
            <div className="cms-brand-actions">
              <span className="cms-badge">CMS</span>
              <button type="button" className="cms-drawer-close" aria-label="Cerrar menú del CMS" onClick={onClose}>
                ×
              </button>
            </div>
          </div>

          <nav className="sidebar-nav" aria-label="Módulos del CMS">
            <ul className="sidebar-nav-list">
              <li>
                <NavButton target="landing" activeTarget={activeTarget} onSelect={onSelectTarget} title="Landing Page" description="Edita tu presentación" />
              </li>
              <li>
                <NavButton target="blog" activeTarget={activeTarget} onSelect={onSelectTarget} title="Dev-Blog" description="Escribe y publica">
                  <CountPill count={postsCount} noun="artículos guardados" />
                </NavButton>
              </li>
              <li>
                <NavButton target="static" activeTarget={activeTarget} onSelect={onSelectTarget} title="Páginas" description="Crea sitios desde plantillas">
                  <CountPill count={sites.length} noun="sitios guardados" />
                </NavButton>
                <ul className="sidebar-site-list" aria-label="Sitios guardados">
                  {sites.length === 0 ? (
                    <li className="sidebar-site-empty">Aún no hay sitios</li>
                  ) : (
                    sites.map((site) => (
                      <li key={site.id}>
                        <button
                          type="button"
                          className={`sidebar-site-item ${selectedSiteId === site.id ? 'active' : ''}`}
                          aria-current={activeTarget === 'static' && selectedSiteId === site.id ? 'true' : undefined}
                          onClick={() => onOpenSite(site)}
                          title={site.name}
                        >
                          <span>{site.name}</span>
                          <small>{site.status === 'archived' ? 'Archivado' : 'Activo'}</small>
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </li>
              <li>
                <NavButton target="metrics" activeTarget={activeTarget} onSelect={onSelectTarget} title="Estadísticas" description="Consulta tus resultados" />
              </li>
            </ul>
          </nav>

          <button type="button" className="sidebar-action" onClick={onNewSite} disabled={!canCreateSite}>
            + Nuevo sitio
          </button>
        </div>

        <div className="sidebar-footer">
          <span className="sidebar-label">Vistas públicas</span>
          <Link href="/" target="_blank" className="nav-item">
            Página de inicio (/) ↗
          </Link>
          <Link href="/blog" target="_blank" className="nav-item">
            Dev-Blog (/blog) ↗
          </Link>
          <button type="button" onClick={onToggleTheme} className="nav-item sidebar-theme-toggle">
            {theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          </button>
          <button type="button" onClick={onLogout} className="nav-item sidebar-logout">
            Salir del CMS
          </button>
        </div>
      </aside>
    </>
  );
}
