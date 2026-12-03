export const DEFAULT_TEMPLATE_KEY = 'product-landing';
const LEGACY_TEMPLATE_KEY = 'static-site';
const DEFAULT_ACCENT = '#a3e635';
const DEFAULT_CTA_URL = '#secciones';
const DEFAULT_SITE_NAME = 'Sitio Estatico';
const DEFAULT_STYLE_LABEL = 'Landing Moderna';
const DEFAULT_CTA_LABEL = 'Ver secciones';

export const DEFAULT_VISUAL_SETTINGS = {
  background_color: '#090d16',
  text_color: '#f8fafc',
  gradient_enabled: false,
  gradient_angle: 135,
  gradient_intensity: 35,
  card_radius: 14,
  button_radius: 10,
  density: 'comfortable'
};

export const INITIAL_SITE_FORM = {
  templateKey: DEFAULT_TEMPLATE_KEY,
  name: '',
  description: '',
  heroTitle: '',
  heroSubtitle: '',
  ctaLabel: DEFAULT_CTA_LABEL,
  ctaUrl: DEFAULT_CTA_URL,
  themeMode: 'dark',
  accentColor: DEFAULT_ACCENT,
  visualSettings: DEFAULT_VISUAL_SETTINGS,
  mediaType: 'none',
  mediaUrl: '',
  sections: []
};

export function findTemplate(templates, key) {
  return templates.find((template) => template.key === key);
}

export function formFromTemplate(template, previous, { preserveName = false } = {}) {
  const defaults = template.defaults;
  return {
    templateKey: template.key,
    name: preserveName ? previous.name : defaults.name || '',
    description: defaults.description || '',
    heroTitle: defaults.hero_title || '',
    heroSubtitle: defaults.hero_subtitle || '',
    ctaLabel: defaults.cta_label || '',
    ctaUrl: defaults.cta_url || DEFAULT_CTA_URL,
    themeMode: defaults.theme_mode || 'dark',
    accentColor: defaults.accent_color || DEFAULT_ACCENT,
    visualSettings: { ...DEFAULT_VISUAL_SETTINGS, ...(defaults.theme_settings || {}) },
    mediaType: defaults.media_type || 'none',
    mediaUrl: defaults.media_url || '',
    sections: Array.isArray(defaults.sections) ? defaults.sections : []
  };
}

export function formFromSite(site, templates) {
  const requestedKey = site.blog_key && site.blog_key !== LEGACY_TEMPLATE_KEY ? site.blog_key : DEFAULT_TEMPLATE_KEY;
  const template = findTemplate(templates, requestedKey);
  return {
    templateKey: template?.key || DEFAULT_TEMPLATE_KEY,
    name: site.name || '',
    description: site.description || '',
    heroTitle: site.hero_title || site.name || '',
    heroSubtitle: site.hero_subtitle || site.description || '',
    ctaLabel: site.cta_label || DEFAULT_CTA_LABEL,
    ctaUrl: site.cta_url || DEFAULT_CTA_URL,
    themeMode: site.theme_mode || 'dark',
    accentColor: site.accent_color || DEFAULT_ACCENT,
    visualSettings: {
      ...DEFAULT_VISUAL_SETTINGS,
      ...(template?.defaults?.theme_settings || {}),
      ...(site.theme_settings || {})
    },
    mediaType: site.media_type || 'none',
    mediaUrl: site.media_url || '',
    sections: Array.isArray(site.sections) && site.sections.length > 0 ? site.sections : template?.defaults?.sections || []
  };
}

export function buildSitePayload(form, template) {
  return {
    name: form.name.trim() || template?.defaults?.name || DEFAULT_SITE_NAME,
    blog_key: form.templateKey || DEFAULT_TEMPLATE_KEY,
    style_label: template?.defaults?.style_label || DEFAULT_STYLE_LABEL,
    description: form.description.trim(),
    status: 'active',
    hero_title: form.heroTitle.trim() || form.name.trim() || DEFAULT_SITE_NAME,
    hero_subtitle: form.heroSubtitle.trim() || form.description.trim(),
    cta_label: form.ctaLabel.trim() || DEFAULT_CTA_LABEL,
    cta_url: form.ctaUrl.trim() || DEFAULT_CTA_URL,
    theme_mode: form.themeMode,
    accent_color: form.accentColor || DEFAULT_ACCENT,
    theme_settings: form.visualSettings,
    media_type: form.mediaType,
    media_url: form.mediaUrl.trim(),
    sections: form.sections,
    custom_html: ''
  };
}

export function newSection(position) {
  return { tag: `Bloque ${position}`, title: 'Nueva sección', body: 'Contenido personalizado del sitio.' };
}

export function filterSites(sites, statusFilter, search) {
  const query = search.trim().toLowerCase();
  return sites.filter((site) => {
    const matchesStatus = statusFilter === 'all' || site.status === statusFilter;
    return (
      matchesStatus &&
      (!query ||
        (site.name || '').toLowerCase().includes(query) ||
        (site.description || '').toLowerCase().includes(query) ||
        (site.style_label || '').toLowerCase().includes(query))
    );
  });
}
