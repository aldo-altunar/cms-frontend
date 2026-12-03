import { PUBLIC_LINKS, notice } from '@/modules/cms/domain/notices';
import CmsActionBar from '@/modules/cms/ui/CmsActionBar';
import DeviceStage from '@/modules/cms/ui/DeviceStage';
import PreviewHeader from '@/modules/cms/ui/PreviewHeader';
import { normalizeLandingConfig } from '../domain/landingConfig';
import LandingContent from './LandingContent';

function TextField({ id, label, value, onChange, multiline = false, placeholder }) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea id={id} className="form-control" rows={3} value={value} onChange={onChange} />
      ) : (
        <input id={id} type="text" className="form-control" placeholder={placeholder} value={value} onChange={onChange} />
      )}
    </div>
  );
}

function SectionGroup({ title, description, children }) {
  return (
    <details className="landing-section-group">
      <summary>
        <span>{title}</span>
        <small>{description}</small>
      </summary>
      <div className="landing-section-body">{children}</div>
    </details>
  );
}

function ItemList({ items, onEdit, onDelete, showTechs = false }) {
  return (
    <ul className="cms-item-list">
      {(items || []).map((item) => (
        <li key={item.id} className="cms-item">
          <div className="cms-item-body">
            <strong>{item.title}</strong>
            <span>{item.body}</span>
            {showTechs && Array.isArray(item.techs) && item.techs.length > 0 && (
              <div className="cms-tag-list">
                {item.techs.map((tech, idx) => (
                  <span key={idx} className="cms-badge">{tech}</span>
                ))}
              </div>
            )}
          </div>
          <div className="action-group">
            <button type="button" className="btn btn-secondary btn-compact" onClick={() => onEdit(item)}>
              Editar
            </button>
            <button type="button" className="btn btn-secondary btn-compact" onClick={() => onDelete(item.id)}>
              Eliminar
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function landingStatusHint({ source, hasPending, isDirty, pendingMessage }) {
  if (source === 'loading') return notice.info('Cargando tus textos…');
  if (source === 'unavailable') {
    return notice.error('No se pudieron cargar tus textos: lo que ves son textos de ejemplo. No guardes hasta reconectar.');
  }
  if (hasPending) return notice.warning(pendingMessage);
  if (source !== 'api') {
    return notice.warning('Sin conexión: ves la última copia guardada en este navegador. Si guardas, quedará pendiente de publicar.');
  }
  return isDirty
    ? notice.warning('Hay cambios sin guardar: la página de inicio publicada muestra la versión anterior.', PUBLIC_LINKS.home)
    : notice.info('Todo publicado: tu página de inicio muestra estos textos.', PUBLIC_LINKS.home);
}

export default function LandingModule({ editor, feedback, frame, previewRef }) {
  const { landingData: data, updateField, aboutDraft, stackDraft } = editor;
  const field = (id, label, key, options = {}) => (
    <TextField id={id} label={label} value={data[key] || ''} onChange={updateField(key)} {...options} />
  );

  return (
    <div className="cms-workspace">
      <section className="editor-card" aria-labelledby="landing-editor-title">
        <div className="cms-card-header">
          <h2 id="landing-editor-title" className="cms-card-title">Tu página de inicio</h2>
        </div>

        <fieldset className="cms-fieldset">
          <legend>Textos principales</legend>
          {field('landing-hero-badge', 'Etiqueta superior', 'heroBadge')}
          {field('landing-hero-title', 'Título principal', 'heroTitle')}
          {field('landing-hero-subtitle', 'Descripción', 'heroSubtitle', { multiline: true })}
        </fieldset>

        <fieldset className="cms-fieldset">
          <legend>Botones y enlaces</legend>
          <div className="form-grid">
            {field('landing-cta-text', 'Texto del botón principal', 'ctaText')}
            {field('landing-cta-href', 'Enlace del botón principal', 'ctaHref')}
          </div>
          <div className="form-grid">
            {field('landing-cta2-text', 'Texto del botón secundario', 'secondaryCtaText')}
            {field('landing-cta2-href', 'Enlace del botón secundario', 'secondaryCtaHref')}
          </div>
        </fieldset>

        <div className="cms-section-stack">
          <SectionGroup title="Sobre mí" description="Presenta tu experiencia y lo que haces">
            <div className="form-grid">
              {field('landing-about-eyebrow', 'Etiqueta de sección', 'aboutEyebrow')}
              {field('landing-about-heading', 'Encabezado', 'aboutHeading')}
            </div>
            <form className="cms-subform" onSubmit={editor.saveAboutItem}>
              <TextField
                id="landing-about-item-title"
                label={aboutDraft.id ? 'Editar bloque' : 'Nuevo bloque'}
                placeholder="Ej. Ingeniería de software"
                value={aboutDraft.title}
                onChange={editor.updateAboutDraft('title')}
              />
              <TextField
                id="landing-about-item-body"
                label="Descripción del bloque"
                multiline
                value={aboutDraft.body}
                onChange={editor.updateAboutDraft('body')}
              />
              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-compact">
                  {aboutDraft.id ? 'Guardar bloque' : '+ Agregar a Sobre mí'}
                </button>
                {aboutDraft.id && (
                  <button type="button" className="btn btn-secondary btn-compact" onClick={editor.cancelAboutEdit}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>
            <ItemList items={data.aboutItems} onEdit={editor.editAboutItem} onDelete={editor.deleteAboutItem} />
          </SectionGroup>

          <SectionGroup title="Conocimientos y herramientas" description="Organiza tus habilidades y tecnologías">
            <div className="form-grid">
              {field('landing-stack-eyebrow', 'Etiqueta de sección', 'stackEyebrow')}
              {field('landing-stack-heading', 'Encabezado', 'stackHeading')}
            </div>
            <form className="cms-subform" onSubmit={editor.saveStackItem}>
              <TextField
                id="landing-stack-item-title"
                label={stackDraft.id ? 'Editar tarjeta' : 'Nueva tarjeta'}
                placeholder="Ej. Frontend y diseño de interfaces"
                value={stackDraft.title}
                onChange={editor.updateStackDraft('title')}
              />
              <TextField
                id="landing-stack-item-body"
                label="Descripción de la tarjeta"
                multiline
                value={stackDraft.body}
                onChange={editor.updateStackDraft('body')}
              />
              <TextField
                id="landing-stack-item-techs"
                label="Tecnologías (separadas por coma)"
                placeholder="Next.js, React, Python, FastAPI"
                value={stackDraft.techs}
                onChange={editor.updateStackDraft('techs')}
              />
              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-compact">
                  {stackDraft.id ? 'Guardar tarjeta' : '+ Agregar tarjeta'}
                </button>
                {stackDraft.id && (
                  <button type="button" className="btn btn-secondary btn-compact" onClick={editor.cancelStackEdit}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>
            <ItemList items={data.stackItems} onEdit={editor.editStackItem} onDelete={editor.deleteStackItem} showTechs />
          </SectionGroup>

          <SectionGroup title="Publicaciones" description="Presenta el enlace a tus artículos">
            {field('landing-blog-eyebrow', 'Etiqueta de sección', 'blogEyebrow')}
            {field('landing-blog-title', 'Título de la tarjeta del Dev-Blog', 'blogCardTitle')}
            {field('landing-blog-body', 'Descripción de la tarjeta', 'blogCardBody', { multiline: true })}
            {field('landing-blog-cta', 'Texto del enlace', 'blogCardCta')}
          </SectionGroup>

          <SectionGroup title="Contacto" description="Indica cómo pueden comunicarse contigo">
            {field('landing-contact-eyebrow', 'Etiqueta de sección', 'contactEyebrow')}
            {field('landing-contact-heading', 'Encabezado', 'contactHeading')}
            {field('landing-contact-body', 'Descripción', 'contactBody', { multiline: true })}
            <div className="form-grid">
              {field('landing-contact-cta', 'Texto del botón', 'contactCtaText')}
              {field('landing-contact-href', 'Enlace (correo o URL)', 'contactHref')}
            </div>
          </SectionGroup>
        </div>

        <CmsActionBar
          label="Acciones de la página de inicio"
          feedback={feedback}
          hint={landingStatusHint(editor)}
          busy={editor.isSaving}
        >
          {(editor.source === 'unavailable' || editor.source === 'fallback') && (
            <button type="button" className="btn btn-secondary" onClick={() => void editor.retryConnection()}>
              Reintentar conexión
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            disabled={editor.isSaving || editor.source === 'unavailable' || editor.source === 'loading'}
            onClick={() => void editor.saveLanding()}
          >
            {editor.isSaving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </CmsActionBar>
      </section>

      <details className="live-preview-details">
        <summary>Vista previa de la página de inicio</summary>
        <section className="live-preview-card preview-fullscreen-shell" ref={previewRef}>
          <PreviewHeader title="Vista previa" frame={frame} />
          <DeviceStage mode={frame.mode}>
            <LandingContent config={normalizeLandingConfig(data)} />
          </DeviceStage>
        </section>
      </details>
    </div>
  );
}
