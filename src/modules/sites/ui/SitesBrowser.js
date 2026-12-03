const STATUS_FILTERS = [
  ['all', null],
  ['active', 'Activos'],
  ['archived', 'Archivados']
];

function TemplateCatalog({ editor }) {
  const { templates, catalogSource, selectedSiteId, form } = editor;
  return (
    <section className="editor-card" aria-labelledby="site-templates-title">
      <div className="cms-card-header">
        <h2 id="site-templates-title" className="cms-card-title">Empieza con una plantilla</h2>
        <span className="cms-card-meta">{templates.length} disponibles</span>
      </div>
      {catalogSource === 'fallback' && (
        <p className="site-api-notice" role="alert">
          No se pudo cargar el catálogo de plantillas: no hay conexión con el servidor del CMS. Inténtalo de nuevo más tarde.
        </p>
      )}
      <div className="templates-grid">
        {templates.map((template) => (
          <article
            key={template.key}
            className={`template-card ${!selectedSiteId && form.templateKey === template.key ? 'selected' : ''}`}
          >
            <div>
              <div className="preview-meta-bar">
                <span className="cms-badge">{template.defaults.style_label}</span>
              </div>
              <h3 className="template-card-title">{template.name}</h3>
              <p className="template-card-text">{template.description}</p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => editor.startNewSite(template.key)}
              disabled={catalogSource !== 'api'}
            >
              Crear desde plantilla
            </button>
          </article>
        ))}
        {catalogSource === 'api' && templates.length === 0 && (
          <p className="cms-field-hint">No hay plantillas disponibles.</p>
        )}
      </div>
    </section>
  );
}

function SavedSites({ editor, onOpenSite }) {
  const { sites, filteredSites, sitesSource, statusFilter, selectedSiteId } = editor;
  return (
    <section className="editor-card" aria-labelledby="site-list-title">
      <div className="cms-card-header">
        <h2 id="site-list-title" className="cms-card-title">Mis sitios guardados</h2>
        <div className="cms-toolbar-group">
          <label htmlFor="site-search" className="cms-sr-only">Buscar sitio</label>
          <input
            id="site-search"
            type="search"
            className="form-control cms-search"
            placeholder="Buscar sitio"
            value={editor.search}
            onChange={(e) => editor.setSearch(e.target.value)}
          />
          <button type="button" className="btn btn-primary" onClick={() => editor.startNewSite()}>
            + Nuevo sitio
          </button>
        </div>
      </div>

      {sitesSource === 'fallback' && (
        <p className="site-api-notice" role="alert">
          No hay conexión con el servidor del CMS: no se pueden mostrar tus sitios ni guardar cambios.
        </p>
      )}

      <div className="cms-filter-group" role="group" aria-label="Filtrar sitios guardados">
        {STATUS_FILTERS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={`viewport-btn ${statusFilter === value ? 'active' : ''}`}
            aria-pressed={statusFilter === value}
            onClick={() => editor.setStatusFilter(value)}
          >
            {label || `Todos (${sites.length})`}
          </button>
        ))}
      </div>

      <div className="templates-grid">
        {filteredSites.map((site) => (
          <article key={site.id} className={`template-card ${selectedSiteId === site.id ? 'selected' : ''}`}>
            <div>
              <div className="preview-meta-bar">
                <span className="cms-badge cms-id">#{site.id}</span>
                <span>{site.style_label || 'Landing Moderna'}</span>
              </div>
              <h3 className="template-card-title">{site.name}</h3>
              <p className="template-card-text">{site.description}</p>
            </div>
            <div className="action-group">
              <button type="button" className="btn btn-primary" onClick={() => onOpenSite(site)}>
                Editar
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => void editor.deleteSite(site.id, site.name)}
                disabled={Boolean(editor.busyAction)}
              >
                {editor.busyAction === 'delete' ? 'Eliminando…' : 'Eliminar'}
              </button>
            </div>
          </article>
        ))}
        {filteredSites.length === 0 && (
          <p className="cms-field-hint">
            {sitesSource === 'fallback'
              ? 'Tus sitios aparecerán aquí cuando vuelva la conexión.'
              : 'No hay sitios que coincidan con el filtro.'}
          </p>
        )}
      </div>
    </section>
  );
}

export default function SitesBrowser({ editor, onOpenSite }) {
  return (
    <div className="cms-workspace">
      <TemplateCatalog editor={editor} />
      <SavedSites editor={editor} onOpenSite={onOpenSite} />
    </div>
  );
}
