import CmsQuickGuide from './CmsQuickGuide';

export default function CmsPageHeader({ title, help, connection, menuOpen, onToggleMenu }) {
  return (
    <header className="cms-page-header">
      <button
        type="button"
        className="cms-menu-toggle"
        aria-label={menuOpen ? 'Cerrar menú del CMS' : 'Abrir menú del CMS'}
        aria-expanded={menuOpen}
        aria-controls="cms-navigation-drawer"
        onClick={onToggleMenu}
      >
        <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
      </button>
      <div className="cms-page-heading">
        <h1>{title}</h1>
        <p className="cms-page-help">{help}</p>
      </div>
      <div className="cms-page-status">
        <span className="cms-status" data-state={connection.state} role="status">
          <span className="cms-status-dot" aria-hidden="true" />
          {connection.label}
        </span>
        <CmsQuickGuide />
      </div>
    </header>
  );
}
