const DEVICE_MODES = [
  ['mobile', 'Celular'],
  ['tablet', 'Tablet'],
  ['desktop', 'Escritorio']
];

function DeviceSwitcher({ mode, onChange }) {
  return (
    <div className="viewport-switcher" role="group" aria-label="Tamaño de vista previa">
      {DEVICE_MODES.map(([value, label]) => (
        <button
          key={value}
          type="button"
          className={`viewport-btn ${mode === value ? 'active' : ''}`}
          aria-pressed={mode === value}
          onClick={() => onChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function FullscreenButton({ isFullscreen, onToggle }) {
  return (
    <button
      type="button"
      className="btn btn-secondary site-fullscreen-button"
      aria-pressed={isFullscreen}
      aria-label={isFullscreen ? 'Salir de pantalla completa (Escape)' : 'Ver en pantalla completa'}
      onClick={onToggle}
    >
      {isFullscreen ? 'Salir (Esc)' : 'Pantalla completa'}
    </button>
  );
}

export default function PreviewHeader({ title, hint, frame }) {
  return (
    <div className="cms-card-header">
      <div>
        <h2 className="cms-card-title">{title}</h2>
        {hint && <p className="cms-card-hint">{hint}</p>}
      </div>
      <div className="cms-preview-controls">
        <DeviceSwitcher mode={frame.mode} onChange={frame.setMode} />
        <FullscreenButton isFullscreen={frame.isFullscreen} onToggle={frame.toggleFullscreen} />
      </div>
    </div>
  );
}
