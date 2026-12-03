const COLOR_SETTINGS = [
  ['background_color', 'Fondo', '#090d16'],
  ['text_color', 'Texto', '#f8fafc']
];

function RangeControl({ label, unit, value, max, disabled, onChange }) {
  return (
    <label className="site-range-control">
      <span>{label} <output>{value}{unit}</output></span>
      <input type="range" min="0" max={max} step="1" value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export default function SiteAppearanceSettings({ editor }) {
  const { form, setFormField, updateVisualSetting } = editor;
  const settings = form.visualSettings;
  const isDark = form.themeMode === 'dark';
  const gradientDisabled = !isDark || !settings.gradient_enabled;
  const setting = (key) => (value) => updateVisualSetting(key, value);

  return (
    <details className="advanced-settings">
      <summary>
        <span>Ajustes avanzados de apariencia</span>
        <small>Colores, degradado, ángulos y redondeo</small>
      </summary>
      <section className="site-visual-settings site-bottom-settings" aria-label="Ajustes visuales">
        <p className="site-visual-hint">Los cambios se aplican a la vista previa y a la página generada.</p>

        <div className="site-bottom-settings-grid">
          <div className="site-theme-row">
            <div className="form-group">
              <label htmlFor="site-theme-mode">Tema de la página</label>
              <select id="site-theme-mode" className="form-control" value={form.themeMode} onChange={(e) => setFormField('themeMode')(e.target.value)}>
                <option value="dark">Oscuro</option>
                <option value="light">Claro</option>
              </select>
            </div>
            <div className="site-color-control">
              <label htmlFor="site-accent-color">Color de acento</label>
              <div className="site-color-picker-line">
                <input
                  id="site-accent-color"
                  type="color"
                  className="site-accent-color-input"
                  value={form.accentColor}
                  onChange={(e) => setFormField('accentColor')(e.target.value)}
                />
                <code className="site-color-value">{form.accentColor}</code>
              </div>
            </div>
          </div>

          <div className="site-color-grid">
            {COLOR_SETTINGS.map(([key, label, fallback]) => (
              <div className="site-color-control" key={key}>
                <label htmlFor={`site-${key}`}>{label}</label>
                <div className="site-color-picker-line">
                  <input id={`site-${key}`} type="color" value={settings[key] || fallback} onChange={(e) => updateVisualSetting(key, e.target.value)} />
                  <code className="site-color-value">{settings[key] || fallback}</code>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="site-gradient-settings">
          <label className="site-checkbox-control">
            <input
              type="checkbox"
              checked={settings.gradient_enabled}
              disabled={!isDark}
              onChange={(e) => updateVisualSetting('gradient_enabled', e.target.checked)}
            />
            <span>Degradado negro a blanco</span>
          </label>
          <p className="site-visual-hint site-gradient-hint">
            {isDark ? 'Disponible en tema oscuro.' : 'Activa el tema oscuro para aplicar el degradado.'}
          </p>
          <div className="site-range-grid">
            <RangeControl label="Ángulo" unit="°" max="360" value={settings.gradient_angle} disabled={gradientDisabled} onChange={setting('gradient_angle')} />
            <RangeControl label="Intensidad" unit="%" max="100" value={settings.gradient_intensity} disabled={gradientDisabled} onChange={setting('gradient_intensity')} />
          </div>
        </div>

        <div className="site-range-grid site-fine-adjustments">
          <RangeControl label="Redondeo de tarjetas" unit="px" max="32" value={settings.card_radius} onChange={setting('card_radius')} />
          <RangeControl label="Redondeo de botones" unit="px" max="32" value={settings.button_radius} onChange={setting('button_radius')} />
          <label className="site-density-control">
            <span>Densidad visual</span>
            <select className="form-control" value={settings.density} onChange={(e) => updateVisualSetting('density', e.target.value)}>
              <option value="compact">Compacta</option>
              <option value="comfortable">Cómoda</option>
              <option value="spacious">Espaciosa</option>
            </select>
          </label>
        </div>
      </section>
    </details>
  );
}
