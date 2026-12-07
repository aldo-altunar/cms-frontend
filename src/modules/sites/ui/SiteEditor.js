import { useRef } from 'react';
import { apiClient } from '@/shared/http/apiClient';
import CmsActionBar from '@/modules/cms/ui/CmsActionBar';
import { notice } from '@/modules/cms/domain/notices';
import SiteAppearanceSettings from './SiteAppearanceSettings';

function InputField({ id, label, value, onChange, required = false }) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="text" className="form-control" required={required} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function SectionCards({ editor }) {
  return (
    <div className="site-sections-panel">
      <div className="site-sections-heading">
        <h3 className="cms-subheading">Secciones y tarjetas</h3>
        <button type="button" className="btn btn-secondary btn-compact" onClick={editor.addSection}>
          + Agregar sección
        </button>
      </div>
      <div className="site-sections-grid">
        {editor.form.sections.map((section, idx) => (
          <div key={idx} className="site-section-card">
            <div className="form-grid">
              <input
                type="text"
                className="form-control"
                placeholder="Etiqueta"
                aria-label={`Etiqueta de la sección ${idx + 1}`}
                value={section.tag || ''}
                onChange={(e) => editor.updateSection(idx, 'tag', e.target.value)}
              />
              <input
                type="text"
                className="form-control"
                placeholder="Título"
                aria-label={`Título de la sección ${idx + 1}`}
                value={section.title || ''}
                onChange={(e) => editor.updateSection(idx, 'title', e.target.value)}
              />
            </div>
            <div className="site-section-content-row">
              <textarea
                className="form-control"
                rows={3}
                placeholder="Contenido"
                aria-label={`Contenido de la sección ${idx + 1}`}
                value={section.body || ''}
                onChange={(e) => editor.updateSection(idx, 'body', e.target.value)}
              />
              <button type="button" className="btn btn-secondary btn-compact" onClick={() => editor.removeSection(idx)}>
                Quitar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function siteStatusHint({ selectedSiteId, isDirty }) {
  if (!selectedSiteId) {
    return notice.warning('Sitio nuevo sin guardar: aún no tiene página pública. Guárdalo para crearla.');
  }
  const link = { href: apiClient.getIndexHtmlUrl(selectedSiteId), label: 'Abrir página ↗' };
  if (isDirty) {
    return notice.warning('Cambios sin guardar: la página pública muestra la última versión guardada.', link);
  }
  return notice.info('Todo guardado: la página pública está al día.', link);
}

export default function SiteEditor({ editor, feedback }) {
  const { form, setFormField, selectedSiteId, selectedTemplate, generatedHtml, busyAction } = editor;
  const isBusy = Boolean(busyAction);
  const cannotSave = isBusy || editor.catalogSource !== 'api';
  const mediaFileRef = useRef(null);

  return (
    <section className="editor-card cms-editor-card site-editor-panel" aria-labelledby="site-editor-title">
      <div className="cms-card-header">
        <h2 id="site-editor-title" className="cms-card-title">
          {selectedSiteId ? `Editando sitio #${selectedSiteId}` : 'Nuevo sitio'}
        </h2>
      </div>

      <form id="site-editor-form" onSubmit={editor.saveSite}>
        <fieldset className="cms-fieldset">
          <legend>Datos del sitio</legend>
          <div className="form-grid">
            <InputField id="site-name" label="Nombre del sitio" required value={form.name} onChange={setFormField('name')} />
            <div className="form-group">
              <label htmlFor="site-template">Plantilla y estructura</label>
              <select
                id="site-template"
                className="form-control"
                value={form.templateKey}
                onChange={(e) => editor.changeTemplate(e.target.value)}
                disabled={editor.catalogSource !== 'api'}
                aria-describedby={selectedTemplate ? 'site-template-hint' : undefined}
              >
                {editor.templates.map((template) => (
                  <option key={template.key} value={template.key}>
                    {template.name}
                  </option>
                ))}
              </select>
              {selectedTemplate && (
                <p id="site-template-hint" className="cms-field-hint">{selectedTemplate.description}</p>
              )}
            </div>
          </div>
        </fieldset>

        <fieldset className="cms-fieldset">
          <legend>Portada del sitio</legend>
          <InputField id="site-hero-title" label="Título principal" value={form.heroTitle} onChange={setFormField('heroTitle')} />
          <InputField id="site-hero-subtitle" label="Subtítulo" value={form.heroSubtitle} onChange={setFormField('heroSubtitle')} />
          <InputField id="site-description" label="Descripción" value={form.description} onChange={setFormField('description')} />
          <div className="form-grid">
            <InputField id="site-cta-label" label="Texto del botón" value={form.ctaLabel} onChange={setFormField('ctaLabel')} />
            <InputField id="site-cta-url" label="Enlace del botón" value={form.ctaUrl} onChange={setFormField('ctaUrl')} />
          </div>
        </fieldset>

        <fieldset className="cms-fieldset site-content-settings">
          <legend>Contenido de la página</legend>
          <p className="cms-field-hint">Añade una imagen o video y organiza las secciones que verán tus visitantes.</p>
          <div className="site-bottom-media-grid">
            <div className="form-group">
              <label htmlFor="site-media-type">Multimedia</label>
              <select
                id="site-media-type"
                className="form-control"
                value={form.mediaType}
                onChange={(e) => {
                  const mediaType = e.target.value;
                  if (mediaType !== form.mediaType) {
                    setFormField('mediaType')(mediaType);
                    setFormField('mediaUrl')('');
                  }
                }}
              >
                <option value="none">Sin multimedia</option>
                <option value="image">Imagen</option>
                <option value="video">Video</option>
              </select>
            </div>
            {form.mediaType !== 'none' && (
              <div className="form-group">
                <label htmlFor="site-media-url">{form.mediaType === 'video' ? 'Enlace de YouTube' : 'Dirección de imagen'}</label>
                <div className="site-media-url-row">
                  <input
                    id="site-media-url"
                    type={form.mediaType === 'video' ? 'url' : 'text'}
                    className="form-control"
                    placeholder={form.mediaType === 'video' ? 'https://www.youtube.com/watch?v=…' : 'https://…'}
                    value={form.mediaUrl}
                    onChange={(e) => setFormField('mediaUrl')(e.target.value)}
                  />
                  {form.mediaType === 'image' && (
                    <>
                      <button type="button" className="btn btn-secondary" onClick={() => mediaFileRef.current?.click()}>
                        Subir imagen
                      </button>
                      <input ref={mediaFileRef} type="file" accept="image/*" hidden onChange={editor.handleMediaFile} />
                    </>
                  )}
                </div>
                <p className="cms-field-hint">Las imágenes que subas pueden pesar hasta 2 MB. Los videos se muestran desde YouTube; no se guardan archivos de video.</p>
              </div>
            )}
          </div>
          <SectionCards editor={editor} />
        </fieldset>

        <SiteAppearanceSettings editor={editor} />

        {generatedHtml && (
          <details className="advanced-settings cms-code-details">
            <summary>
              <span>Ver código de la página</span>
              <small>Archivo index.html generado</small>
            </summary>
            <div className="cms-code-details-body">
              <label htmlFor="site-generated-html" className="cms-sr-only">Código HTML generado</label>
              <textarea id="site-generated-html" className="form-control cms-code-output" rows={10} readOnly value={generatedHtml} />
            </div>
          </details>
        )}
      </form>

      <CmsActionBar
        label="Acciones del sitio"
        feedback={feedback}
        hint={siteStatusHint({ selectedSiteId, isDirty: editor.isDirty })}
        busy={isBusy}
      >
        {selectedSiteId && (
          <a href={apiClient.getIndexHtmlUrl(selectedSiteId)} target="_blank" rel="noreferrer" className="btn btn-secondary">
            Abrir página ↗
          </a>
        )}
        {generatedHtml && (
          <button type="button" className="btn btn-secondary" onClick={editor.downloadGeneratedHtml}>
            Descargar .html
          </button>
        )}
        <button type="submit" form="site-editor-form" className="btn btn-secondary" disabled={cannotSave}>
          {busyAction === 'save' ? 'Guardando…' : 'Guardar cambios'}
        </button>
        <button type="button" className="btn btn-primary" onClick={editor.saveAndGenerate} disabled={cannotSave}>
          {busyAction === 'generate' ? 'Generando…' : 'Guardar y generar página'}
        </button>
      </CmsActionBar>
    </section>
  );
}
