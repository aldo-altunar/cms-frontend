function toCount(value) {
  return Number.isFinite(Number(value)) ? Number(value) : 0;
}

function formatEventDate(isoDate) {
  return isoDate
    ? new Date(isoDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'medium' })
    : 'Sin fecha';
}

const NO_DATA_TEXT = 'Sin datos: aún no se pudieron cargar las estadísticas.';

function SummaryValue({ hasData, value }) {
  if (!hasData) {
    return (
      <strong>
        <span aria-hidden="true">—</span>
        <span className="cms-sr-only">sin datos</span>
      </strong>
    );
  }
  return <strong>{toCount(value)}</strong>;
}

function TopRoutes({ rows, hasData }) {
  if (rows.length === 0) {
    return <div className="metrics-empty">{hasData ? 'Aún no hay visitas registradas.' : NO_DATA_TEXT}</div>;
  }
  const maxVisits = Math.max(...rows.map((row) => Number(row.visits) || 0), 1);
  return rows.map((row) => (
    <div className="metric-route-row" key={row.route}>
      <div className="metric-route-meta">
        <strong>{row.route}</strong>
        <span>{row.visits} visitas</span>
      </div>
      <div className="metric-route-track" aria-hidden="true">
        <span style={{ width: `${Math.max(6, ((Number(row.visits) || 0) / maxVisits) * 100)}%` }} />
      </div>
    </div>
  ));
}

export default function MetricsModule({ metrics, metricsState, onRefresh, banner }) {
  const topPages = metrics.top_pages || [];
  const recentActivity = metrics.recent_activity || [];
  const hasData = Boolean(metricsState.updatedAt);
  const summary = [
    ['Visitas a las páginas', metrics.navigation_views],
    ['Interacciones registradas', metrics.total_activities],
    ['Artículos publicados', metrics.published_posts],
    ['Sitios creados', metrics.total_sites]
  ];

  return (
    <>
      <div className="cms-page-toolbar">
        <div className="cms-toolbar-group">
          <button type="button" className="btn btn-secondary" disabled={metricsState.loading} onClick={() => void onRefresh()}>
            {metricsState.loading ? 'Actualizando…' : 'Actualizar datos'}
          </button>
        </div>
      </div>
      {banner}

      <div className="cms-workspace metrics-panel">
        {metricsState.error && (
          <div className="metrics-error" role="alert">
            {metricsState.error}{' '}
            {hasData
              ? 'Se muestran los últimos datos cargados, que pueden no estar al día.'
              : 'Aún no hay datos que mostrar; pulsa "Actualizar datos" para reintentar.'}
          </div>
        )}

        <section aria-label="Resumen en números">
          <ul className="metrics-row">
            {summary.map(([label, value]) => (
              <li className="metric-box" key={label}>
                <span className="metric-box-label">{label}</span>
                <SummaryValue hasData={hasData} value={value} />
              </li>
            ))}
          </ul>
        </section>

        <div className="metrics-content-grid">
          <section className="metrics-card" aria-labelledby="metrics-routes-title">
            <div className="metrics-card-heading">
              <div>
                <h2 id="metrics-routes-title">Rutas más visitadas</h2>
                <p>Cuántas visitas recibió cada página</p>
              </div>
              <span className="cms-card-meta">{hasData ? `${topPages.length} rutas` : '—'}</span>
            </div>
            <div className="metric-routes">
              <TopRoutes rows={topPages} hasData={hasData} />
            </div>
          </section>

          <section className="metrics-card metrics-history-card" aria-labelledby="metrics-history-title">
            <div className="metrics-card-heading">
              <div>
                <h2 id="metrics-history-title">Historial reciente</h2>
                <p>Últimos eventos registrados en el CMS</p>
              </div>
              <span className="cms-card-meta">{hasData ? `${recentActivity.length} eventos` : '—'}</span>
            </div>
            <div className="table-wrapper metrics-table-wrapper">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Evento</th>
                    <th>Destino</th>
                    <th>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivity.length === 0 ? (
                    <tr><td colSpan={4}><div className="metrics-empty">{hasData ? 'Aún no hay eventos registrados.' : NO_DATA_TEXT}</div></td></tr>
                  ) : (
                    recentActivity.map((item) => (
                      <tr key={item.id}>
                        <td className="cms-id">#{item.id}</td>
                        <td><strong>{item.event_name}</strong></td>
                        <td className="metrics-target">{item.target}</td>
                        <td>{formatEventDate(item.created_at)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
