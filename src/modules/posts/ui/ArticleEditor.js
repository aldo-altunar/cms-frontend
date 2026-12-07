import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const SNIPPET_BUTTONS = [
  ['paragraph', 'Párrafo'],
  ['h2', 'Subtítulo'],
  ['h3', 'Subsección'],
  ['code', 'Código'],
  ['callout', 'Nota'],
  ['image', 'Imagen por URL'],
  ['video', 'Video por enlace']
];

function CoverFieldset({ editor }) {
  const { coverUrl } = editor.article;
  const coverFileRef = useRef(null);
  return (
    <fieldset className="cms-fieldset">
      <legend>Portada</legend>
      {coverUrl ? (
        <Image src={coverUrl} alt="Portada del artículo" width={1200} height={600} unoptimized className="cms-cover-image" />
      ) : (
        <p className="cms-field-hint">Sin imagen asignada. Tamaño recomendado: 1600 × 900.</p>
      )}
      <div className="cms-inline-actions">
        <button type="button" className="btn btn-secondary btn-compact" onClick={() => coverFileRef.current?.click()}>
          {coverUrl ? 'Cambiar imagen' : 'Subir imagen'}
        </button>
        {coverUrl && (
          <button type="button" className="btn btn-secondary btn-compact" onClick={editor.removeCover}>
            Quitar portada
          </button>
        )}
        <input ref={coverFileRef} type="file" accept="image/*" hidden onChange={editor.handleCoverFile} />
      </div>
      <div className="form-group">
        <label htmlFor="post-cover-url">O pega la dirección de una imagen</label>
        <div className="cms-inline-field">
          <input
            id="post-cover-url"
            type="text"
            className="form-control"
            placeholder="https://…"
            value={editor.coverInput}
            onChange={(e) => editor.setCoverInput(e.target.value)}
          />
          <button type="button" className="btn btn-secondary" onClick={editor.applyCoverInput}>
            Aplicar
          </button>
        </div>
      </div>
    </fieldset>
  );
}

function TextFieldset({ editor }) {
  const { article, setField } = editor;
  const sectionMediaFileRef = useRef(null);
  const contentRef = useRef(null);
  const [pendingCaret, setPendingCaret] = useState(null);

  // El campo conserva su cursor aunque pierda el foco al pulsar un botón; si nunca se tocó,
  // el navegador lo deja al final del texto.
  const currentSelection = () => {
    const field = contentRef.current;
    return field ? { start: field.selectionStart, end: field.selectionEnd, content: field.value } : null;
  };

  // Tras insertar, devuelve el foco al campo y selecciona el texto de ejemplo de la sección.
  useEffect(() => {
    const field = contentRef.current;
    if (!pendingCaret || !field) return;
    field.focus();
    field.setSelectionRange(pendingCaret.selectionStart, pendingCaret.selectionEnd);
  }, [pendingCaret]);

  const insertSection = (kind) => setPendingCaret(editor.insertSectionSnippet(kind, currentSelection()));
  const handleMediaFile = (event) => editor.handleSectionMediaFile(event, currentSelection(), setPendingCaret);

  return (
    <fieldset className="cms-fieldset">
      <legend>Texto del artículo</legend>
      <div className="form-group">
        <label htmlFor="post-title">Título *</label>
        <input
          id="post-title"
          type="text"
          className="form-control"
          required
          value={article.title}
          onChange={(e) => setField('title')(e.target.value)}
          placeholder="Escribe el título del artículo"
        />
      </div>

      <div className="form-group">
        <label htmlFor="post-excerpt">Resumen *</label>
        <textarea
          id="post-excerpt"
          className="form-control"
          rows={2}
          required
          value={article.excerpt}
          onChange={(e) => setField('excerpt')(e.target.value)}
          placeholder="Una o dos frases que inviten a leer"
        />
      </div>

      <div className="cms-snippet-bar" role="group" aria-labelledby="post-snippets-label">
        <span id="post-snippets-label" className="cms-snippet-label">Agregar sección</span>
        <div className="cms-snippet-buttons">
          {SNIPPET_BUTTONS.map(([kind, label]) => (
            <button key={kind} type="button" className="tool-btn" onClick={() => insertSection(kind)}>{label}</button>
          ))}
          <button type="button" className="tool-btn" onClick={() => sectionMediaFileRef.current?.click()}>Subir imagen</button>
          <input ref={sectionMediaFileRef} type="file" accept="image/*" hidden onChange={handleMediaFile} />
        </div>
        <p className="cms-field-hint">Las imágenes que subas pueden pesar hasta 1 MB. Para videos, usa «Video por enlace» y pega una dirección de YouTube.</p>
      </div>

      <div className="form-group">
        <label htmlFor="post-content">Contenido *</label>
        <textarea
          ref={contentRef}
          id="post-content"
          className="form-control cms-content-textarea"
          rows={14}
          required
          value={article.content}
          onChange={(e) => setField('content')(e.target.value)}
          placeholder="Escribe aquí. Usa ## para un subtítulo y > para una nota."
          aria-describedby="post-word-count"
        />
        <p id="post-word-count" className="cms-word-count">
          {editor.wordCount} {editor.wordCount === 1 ? 'palabra' : 'palabras'} · {editor.readMinutes} min de lectura
        </p>
      </div>
    </fieldset>
  );
}

export default function ArticleEditor({ editor, actions }) {
  const { editingId } = editor.article;
  const handleSubmit = async (event) => {
    event.preventDefault();
    await editor.savePost(editor.article.status);
  };

  return (
    <section className="editor-card cms-editor-card" aria-labelledby="article-editor-title">
      <div className="cms-card-header">
        <h2 id="article-editor-title" className="cms-card-title">
          {editingId ? `Editando artículo #${editingId}` : 'Nuevo artículo'}
        </h2>
        <div className="cms-start-actions" role="group" aria-label="Empezar desde">
          <span>Empezar desde:</span>
          <button type="button" className="btn btn-secondary btn-compact" onClick={editor.resetEditor}>
            En blanco
          </button>
          <button type="button" className="btn btn-secondary btn-compact" onClick={editor.loadExample}>
            Restaurar ejemplo
          </button>
          <button type="button" className="btn btn-secondary btn-compact" onClick={editor.loadUxCaseTemplate}>
            Plantilla Caso UX
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <CoverFieldset editor={editor} />
        <TextFieldset editor={editor} />
      </form>
      {actions}
    </section>
  );
}
