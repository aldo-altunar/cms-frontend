export default function ArticleOptionsPanel({ editor }) {
  const { article, setField, configTab, setConfigTab, outline } = editor;
  return (
    <section id="article-options" className="editor-card cms-options-panel" aria-labelledby="article-options-title">
      <div className="cms-card-header">
        <h2 id="article-options-title" className="cms-card-title">Opciones del artículo</h2>
        <div className="cms-toolbar-group">
          <div className="viewport-switcher" role="group" aria-label="Tipo de opciones">
            <button
              type="button"
              className={`viewport-btn ${configTab === 'publish' ? 'active' : ''}`}
              aria-pressed={configTab === 'publish'}
              onClick={() => setConfigTab('publish')}
            >
              Publicación
            </button>
            <button
              type="button"
              className={`viewport-btn ${configTab === 'outline' ? 'active' : ''}`}
              aria-pressed={configTab === 'outline'}
              onClick={() => setConfigTab('outline')}
            >
              Índice
            </button>
          </div>
          <button
            type="button"
            className="tool-btn"
            onClick={() => editor.setShowOptions(false)}
            aria-label="Cerrar opciones del artículo"
          >
            ×
          </button>
        </div>
      </div>

      {configTab === 'publish' && (
        <div className="cms-options-grid">
          <div className="form-group">
            <label htmlFor="post-status">Estado</label>
            <select id="post-status" className="form-control" value={article.status} onChange={(e) => setField('status')(e.target.value)}>
              <option value="draft">Borrador</option>
              <option value="published">Publicado</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="post-category">Categoría</label>
            <input id="post-category" type="text" className="form-control" value={article.category} onChange={(e) => setField('category')(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="post-tags">Etiquetas (separadas por coma)</label>
            <input id="post-tags" type="text" className="form-control" value={article.tagsInput} onChange={(e) => setField('tagsInput')(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="post-author">Autor</label>
            <input id="post-author" type="text" className="form-control" value={article.author} onChange={(e) => setField('author')(e.target.value)} />
          </div>
        </div>
      )}

      {configTab === 'outline' && (
        <div className="cms-outline">
          {outline.length === 0 ? (
            <p>Agrega subtítulos con ## o ### para ver el índice.</p>
          ) : (
            <ol>
              {outline.map((heading, index) => (
                <li key={index} className={heading.type === 'h3' ? 'is-nested' : undefined}>{heading.text}</li>
              ))}
            </ol>
          )}
        </div>
      )}
    </section>
  );
}
