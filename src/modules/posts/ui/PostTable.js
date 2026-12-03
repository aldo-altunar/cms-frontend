export default function PostTable({
  posts,
  onEdit,
  onDelete,
  emptyMessage = 'Todavía no hay artículos guardados.'
}) {
  const postRows = Array.isArray(posts) ? posts : [];

  return (
    <div className="table-wrapper">
      <table className="cms-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Título</th>
            <th>Estado</th>
            <th>Categoría</th>
            <th>Autor</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {postRows.length === 0 ? (
            <tr>
              <td colSpan={6} className="cms-table-muted">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            postRows.map((post) => (
              <tr key={post.id}>
                <td className="cms-id">#{post.id}</td>
                <td><strong>{post.title}</strong></td>
                <td>
                  <span className={`post-status-badge ${post.status}`}>
                    {post.status === 'draft' ? 'Borrador' : 'Publicado'}
                  </span>
                </td>
                <td className="cms-table-muted">{post.category || 'Ingenieria & UX'}</td>
                <td className="cms-table-muted">{post.author || 'Aldo Cruz Altunar'}</td>
                <td>
                  <div className="action-group" role="group" aria-label={`Acciones para el artículo #${post.id}`}>
                    <button type="button" className="btn-sm btn-edit" onClick={() => onEdit(post)}>
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn-sm btn-delete"
                      onClick={() => onDelete(post.id, post.title, post.status)}
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}