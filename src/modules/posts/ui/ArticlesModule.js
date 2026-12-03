import { PUBLIC_LINKS, notice } from '@/modules/cms/domain/notices';
import CmsActionBar from '@/modules/cms/ui/CmsActionBar';
import DeviceStage from '@/modules/cms/ui/DeviceStage';
import PreviewHeader from '@/modules/cms/ui/PreviewHeader';
import ArticleEditor from './ArticleEditor';
import ArticleOptionsPanel from './ArticleOptionsPanel';
import PostCard from './PostCard';
import PostModal from './PostModal';
import PostTable from './PostTable';

function articleStatusHint({ article, savedStatus, isDirty }) {
  if (!article.editingId) {
    return isDirty
      ? notice.warning('Artículo nuevo sin guardar: todavía no existe en el CMS ni en el Dev-Blog.')
      : notice.info('Artículo nuevo: guárdalo como borrador o publícalo.');
  }
  if (savedStatus === 'published') {
    return isDirty
      ? notice.warning('Publicado, pero con cambios sin guardar: el Dev-Blog muestra la versión anterior.', PUBLIC_LINKS.blog)
      : notice.info('Publicado: visible en el Dev-Blog.', PUBLIC_LINKS.blog);
  }
  return isDirty
    ? notice.warning('Borrador con cambios sin guardar. No aparece en el Dev-Blog.')
    : notice.info('Borrador guardado: solo tú lo ves.');
}

function ArticlesToolbar({ editor, postsCount }) {
  const { articleTab, setArticleTab, studioMode, setStudioMode, showOptions, setShowOptions } = editor;
  return (
    <div className="cms-page-toolbar">
      <div className="cms-tabs" role="group" aria-label="Secciones de artículos">
        <button
          type="button"
          className={`cms-tab ${articleTab === 'write' ? 'active' : ''}`}
          aria-pressed={articleTab === 'write'}
          onClick={() => setArticleTab('write')}
        >
          Escribir
        </button>
        <button
          type="button"
          className={`cms-tab ${articleTab === 'list' ? 'active' : ''}`}
          aria-pressed={articleTab === 'list'}
          onClick={() => setArticleTab('list')}
        >
          Mis artículos ({postsCount})
        </button>
      </div>
      {articleTab === 'write' && (
        <div className="cms-toolbar-group">
          <div className="viewport-switcher" role="group" aria-label="Modo de trabajo">
            <button
              type="button"
              className={`viewport-btn ${studioMode === 'split' ? 'active' : ''}`}
              aria-pressed={studioMode === 'split'}
              onClick={() => setStudioMode('split')}
            >
              Dividida
            </button>
            <button
              type="button"
              className={`viewport-btn ${studioMode === 'preview' ? 'active' : ''}`}
              aria-pressed={studioMode === 'preview'}
              onClick={() => setStudioMode('preview')}
            >
              Vista previa
            </button>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            aria-expanded={showOptions}
            aria-controls="article-options"
            onClick={() => setShowOptions((previous) => !previous)}
          >
            {showOptions ? 'Cerrar opciones' : 'Más opciones del artículo'}
          </button>
        </div>
      )}
    </div>
  );
}

export default function ArticlesModule({ editor, posts, postsSource, feedback, frame, previewRef, banner }) {
  const { articleTab, studioMode } = editor;
  const isSplit = studioMode === 'split';

  const actions = (
    <CmsActionBar
      label="Acciones del artículo"
      feedback={feedback}
      hint={articleStatusHint(editor)}
      busy={editor.isSaving}
    >
      <button type="button" className="btn btn-secondary" disabled={editor.isSaving} onClick={() => void editor.savePost('draft')}>
        {editor.isSaving ? 'Guardando…' : 'Guardar borrador'}
      </button>
      <button type="button" className="btn btn-primary" disabled={editor.isSaving} onClick={() => void editor.savePost('published')}>
        {editor.isSaving ? 'Guardando…' : 'Publicar'}
      </button>
    </CmsActionBar>
  );

  const preview = (
    <section className="live-preview-card cms-preview-card preview-fullscreen-shell" ref={previewRef}>
      <PreviewHeader title="Vista previa" frame={frame} />
      <DeviceStage mode={frame.mode}>
        <PostCard post={editor.previewPost} showStatus onRead={() => editor.setPreviewModalOpen(true)} />
      </DeviceStage>
    </section>
  );

  return (
    <>
      <ArticlesToolbar editor={editor} postsCount={posts.length} />
      {banner}

      {articleTab === 'write' && editor.showOptions && <ArticleOptionsPanel editor={editor} />}

      {articleTab === 'write' && (
        <div className={`cms-workspace ${isSplit ? 'is-split' : ''}`}>
          {isSplit ? <ArticleEditor editor={editor} actions={actions} /> : null}
          {isSplit ? (
            preview
          ) : (
            <div className="cms-workspace-column">
              {preview}
              {actions}
            </div>
          )}
        </div>
      )}

      {articleTab === 'list' && (
        <section className="editor-card" aria-labelledby="article-list-title">
          <div className="cms-card-header">
            <h2 id="article-list-title" className="cms-card-title">Artículos guardados</h2>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (editor.resetEditor()) editor.setArticleTab('write');
              }}
            >
              + Nuevo artículo
            </button>
          </div>
          <PostTable
            posts={posts}
            onEdit={editor.startEdit}
            onDelete={editor.deletePost}
            emptyMessage={
              postsSource === 'fallback'
                ? 'No hay conexión con el servidor del CMS: no se pueden mostrar tus artículos guardados. No se muestran ejemplos para no confundirlos con datos reales.'
                : 'Todavía no hay artículos guardados.'
            }
          />
        </section>
      )}

      <PostModal post={editor.previewModalOpen ? editor.previewPost : null} onClose={() => editor.setPreviewModalOpen(false)} />
    </>
  );
}
