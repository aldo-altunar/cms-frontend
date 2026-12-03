import DeviceStage from '@/modules/cms/ui/DeviceStage';
import PreviewHeader from '@/modules/cms/ui/PreviewHeader';
import SiteEditor from './SiteEditor';
import SitesBrowser from './SitesBrowser';

const PREVIEW_STATUS = {
  loading: 'Generando vista previa desde la plantilla…',
  error: 'No se pudo generar la vista previa: no hay conexión con el servidor del CMS. Tus cambios en el formulario no se pierden.',
  ready: 'Muestra cómo quedará la página al guardar (incluye cambios sin guardar).',
  idle: 'Selecciona una plantilla para ver el sitio.'
};

function SitesToolbar({ editor }) {
  const { workspaceTab, setWorkspaceTab, showPreview, setShowPreview } = editor;
  return (
    <div className="cms-page-toolbar">
      <div className="cms-tabs" role="group" aria-label="Secciones de sitios">
        <button
          type="button"
          aria-pressed={workspaceTab === 'browse'}
          className={`cms-tab ${workspaceTab === 'browse' ? 'active' : ''}`}
          onClick={() => setWorkspaceTab('browse')}
        >
          Mis sitios y plantillas
        </button>
        <button
          type="button"
          aria-pressed={workspaceTab === 'edit'}
          className={`cms-tab ${workspaceTab === 'edit' ? 'active' : ''}`}
          onClick={() => setWorkspaceTab('edit')}
        >
          Editar sitio y vista previa
        </button>
      </div>
      {workspaceTab === 'edit' && (
        <div className="cms-toolbar-group">
          <button
            type="button"
            className="btn btn-secondary"
            aria-pressed={showPreview}
            onClick={() => setShowPreview((previous) => !previous)}
          >
            {showPreview ? 'Ocultar vista previa' : 'Mostrar vista previa'}
          </button>
        </div>
      )}
    </div>
  );
}

function SitePreview({ preview, frame, previewRef }) {
  return (
    <section className="live-preview-card cms-preview-card preview-fullscreen-shell" ref={previewRef}>
      <PreviewHeader title="Vista previa" frame={frame} />
      <p className="site-preview-status" role="status">
        {PREVIEW_STATUS[preview.state] || PREVIEW_STATUS.idle}
      </p>
      {preview.html && (
        <DeviceStage mode={frame.mode}>
          <iframe
            title="Vista previa del sitio"
            srcDoc={preview.html}
            sandbox="allow-scripts"
            allow="fullscreen"
            className="site-preview-iframe"
          />
        </DeviceStage>
      )}
    </section>
  );
}

export default function SitesModule({ editor, feedback, frame, previewRef, banner, onOpenSite }) {
  return (
    <>
      <SitesToolbar editor={editor} />
      {banner}

      {editor.workspaceTab === 'browse' && <SitesBrowser editor={editor} onOpenSite={onOpenSite} />}

      {editor.workspaceTab === 'edit' && (
        <div className={`cms-workspace ${editor.showPreview ? 'is-split' : ''}`}>
          <SiteEditor editor={editor} feedback={feedback} />
          {editor.showPreview && <SitePreview preview={editor.preview} frame={frame} previewRef={previewRef} />}
        </div>
      )}
    </>
  );
}
