'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiClient } from '@/shared/http/apiClient';
import { downloadTextFile } from '@/shared/files/downloadTextFile';
import { MAX_IMAGE_BYTES, readFileAsDataUrl, takeSelectedFile } from '@/shared/files/readFileAsDataUrl';
import { describeError, hasSameContent, notice } from '@/modules/cms/domain/notices';
import {
  DEFAULT_TEMPLATE_KEY,
  INITIAL_SITE_FORM,
  buildSitePayload,
  filterSites,
  findTemplate,
  formFromSite,
  formFromTemplate,
  newSection
} from '../domain/siteForm';
import { useSitePreview } from './useSitePreview';

const DISCARD_PROMPT = 'Hay cambios sin guardar en este sitio. ¿Quieres descartarlos?';

function publicPageLink(siteId) {
  return { href: apiClient.getIndexHtmlUrl(siteId), label: 'Abrir página ↗' };
}

export function useSiteEditor({ setFeedback, reloadAll, onActivate, isActive }) {
  const [sites, setSites] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [sitesSource, setSitesSource] = useState('loading');
  const [catalogSource, setCatalogSource] = useState('loading');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [workspaceTab, setWorkspaceTab] = useState('browse');
  const [selectedSiteId, setSelectedSiteId] = useState(null);
  const [form, setForm] = useState(INITIAL_SITE_FORM);
  const [baseline, setBaseline] = useState(INITIAL_SITE_FORM);
  const [busyAction, setBusyAction] = useState(null);
  const [generatedHtml, setGeneratedHtml] = useState('');
  const [showPreview, setShowPreview] = useState(true);
  const selectedSiteIdRef = useRef(selectedSiteId);
  const templatesRef = useRef(templates);

  const isDirty = !hasSameContent(form, baseline);
  const confirmDiscard = () => !isDirty || window.confirm(DISCARD_PROMPT);

  useEffect(() => {
    selectedSiteIdRef.current = selectedSiteId;
  }, [selectedSiteId]);

  const selectSiteId = (siteId) => {
    selectedSiteIdRef.current = siteId;
    setSelectedSiteId(siteId);
  };

  const applyTemplate = useCallback((template, { preserveName = false, keepSelectedSite = false } = {}) => {
    if (!template?.defaults) return;
    if (keepSelectedSite) {
      setForm((previous) => formFromTemplate(template, previous, { preserveName }));
    } else {
      selectedSiteIdRef.current = null;
      setSelectedSiteId(null);
      const next = formFromTemplate(template, INITIAL_SITE_FORM);
      setForm(next);
      setBaseline(next);
    }
    setGeneratedHtml('');
  }, []);

  const applySite = useCallback((site) => {
    if (!site) return;
    selectedSiteIdRef.current = site.id;
    setSelectedSiteId(site.id);
    const next = formFromSite(site, templatesRef.current);
    setForm(next);
    setBaseline(next);
    setGeneratedHtml('');
  }, []);

  const applyLoadResults = useCallback((templatesResult, sitesResult) => {
    let loadedTemplates = [];
    if (templatesResult.status === 'fulfilled' && Array.isArray(templatesResult.value)) {
      loadedTemplates = templatesResult.value;
      templatesRef.current = loadedTemplates;
      setTemplates(loadedTemplates);
      setCatalogSource('api');
    } else {
      templatesRef.current = [];
      setTemplates([]);
      setCatalogSource('fallback');
      setFeedback(notice.error('No se pudo cargar el catálogo de plantillas: no hay conexión con el servidor del CMS.'));
    }

    if (sitesResult.status === 'fulfilled') {
      const loadedSites = Array.isArray(sitesResult.value?.sites) ? sitesResult.value.sites : [];
      setSites(loadedSites);
      setSitesSource(sitesResult.value?.source || 'api');
      if (!selectedSiteIdRef.current && loadedSites.length > 0) {
        applySite(loadedSites[0]);
      } else if (!selectedSiteIdRef.current && loadedTemplates.length > 0) {
        applyTemplate(loadedTemplates[0]);
      }
    } else {
      setSites([]);
      setSitesSource('fallback');
      setFeedback(notice.error('No se pudieron cargar tus sitios guardados: no hay conexión con el servidor del CMS.'));
    }
  }, [applySite, applyTemplate, setFeedback]);

  const selectedTemplate = findTemplate(templates, form.templateKey);
  const sitePayload = buildSitePayload(form, selectedTemplate);
  const preview = useSitePreview({ enabled: isActive && Boolean(selectedTemplate), payload: sitePayload });

  const setFormField = (key) => (value) => setForm((previous) => ({ ...previous, [key]: value }));
  const updateVisualSetting = (key, value) =>
    setForm((previous) => ({ ...previous, visualSettings: { ...previous.visualSettings, [key]: value } }));

  const updateSections = (update) => setForm((previous) => ({ ...previous, sections: update(previous.sections) }));
  const addSection = () => {
    updateSections((sections) => [...sections, newSection(sections.length + 1)]);
    setFeedback(notice.info('Sección agregada. Guarda el sitio para que aparezca en su página.'));
  };
  const updateSection = (index, field, value) =>
    updateSections((sections) => sections.map((section, idx) => (idx === index ? { ...section, [field]: value } : section)));
  const removeSection = (index) => {
    const section = form.sections[index];
    if (!window.confirm(`¿Quitar la sección "${section?.title || index + 1}"?`)) return;
    updateSections((sections) => sections.filter((_, idx) => idx !== index));
    setFeedback(notice.info('Sección quitada. Guarda el sitio para aplicar el cambio en su página.'));
  };

  const handleMediaFile = (event) => {
    const file = takeSelectedFile(event);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFeedback(notice.error('Los videos se agregan con un enlace de YouTube; no se pueden subir archivos de video.'));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFeedback(notice.error(`"${file.name}" supera el límite de 2 MB. Elige una imagen más pequeña.`));
      return;
    }
    readFileAsDataUrl(
      file,
      (dataUrl) => {
        setForm((previous) => ({ ...previous, mediaType: 'image', mediaUrl: dataUrl }));
        setFeedback(notice.info(`Imagen "${file.name}" lista. Guarda el sitio para conservarla.`));
      },
      () => setFeedback(notice.error(`No se pudo leer "${file.name}". Prueba con otro archivo.`))
    );
  };

  const openTemplate = (templateKey) => {
    const template = findTemplate(templatesRef.current, templateKey);
    if (!template) {
      setFeedback(notice.error('No se puede crear un sitio: el catálogo de plantillas no está disponible. Revisa la conexión.'));
      return;
    }
    applyTemplate(template);
    setWorkspaceTab('edit');
    onActivate();
    setFeedback(notice.info(`Nuevo sitio basado en "${template.name}". Aún no está guardado ni tiene página pública.`));
  };

  const startNewSite = (templateKey = form.templateKey || DEFAULT_TEMPLATE_KEY) => {
    if (!confirmDiscard()) return;
    openTemplate(templateKey);
  };

  const changeTemplate = (templateKey) => {
    if (templateKey === form.templateKey) return;
    const template = findTemplate(templatesRef.current, templateKey);
    if (!template) {
      setFeedback(notice.error('La plantilla seleccionada ya no está disponible.'));
      return;
    }
    const confirmed = window.confirm(
      `Cambiar a "${template.name}" reemplazará títulos, secciones, colores y multimedia por los de la plantilla (se conserva el nombre). ¿Continuar?`
    );
    if (!confirmed) return;
    applyTemplate(template, { preserveName: true, keepSelectedSite: true });
    setFeedback(notice.info(`Plantilla cambiada a "${template.name}". Guarda el sitio para aplicarla a su página.`));
  };

  const openSite = (site) => {
    if (site.id !== selectedSiteId && !confirmDiscard()) return false;
    applySite(site);
    setWorkspaceTab('edit');
    return true;
  };

  const persistCurrentSite = async () => {
    const snapshot = form;
    const saved = selectedSiteId
      ? await apiClient.updateSite(selectedSiteId, sitePayload)
      : await apiClient.createSite(sitePayload);
    selectSiteId(saved.id);
    setBaseline(snapshot);
    setGeneratedHtml(saved.generated_html || '');
    return saved;
  };

  const runBusy = async (action, task) => {
    if (busyAction) return;
    setBusyAction(action);
    try {
      await task();
    } finally {
      setBusyAction(null);
    }
  };

  const saveSite = (event) => {
    event?.preventDefault();
    return runBusy('save', async () => {
      setFeedback(notice.pending('Guardando sitio…'));
      try {
        const saved = await persistCurrentSite();
        await reloadAll();
        setFeedback(notice.success(`Sitio "${saved.name}" guardado: su página pública ya muestra estos cambios.`, publicPageLink(saved.id)));
      } catch (error) {
        setFeedback(notice.error(describeError(error, 'No se pudo guardar el sitio')));
      }
    });
  };

  const deleteSite = async (siteId, nameLabel) => {
    if (!window.confirm(`¿Eliminar el sitio "${nameLabel}" (#${siteId})? Su página pública dejará de existir y no se puede deshacer.`)) return;
    await runBusy('delete', async () => {
      setFeedback(notice.pending(`Eliminando sitio #${siteId}…`));
      try {
        await apiClient.deleteSite(siteId);
        if (selectedSiteIdRef.current === siteId) openTemplate(form.templateKey || DEFAULT_TEMPLATE_KEY);
        await reloadAll();
        setFeedback(notice.success(`Sitio #${siteId} eliminado. Su página pública ya no está disponible.`));
      } catch (error) {
        setFeedback(notice.error(describeError(error, `No se pudo eliminar el sitio #${siteId}`)));
      }
    });
  };

  const saveAndGenerate = () =>
    runBusy('generate', async () => {
      setFeedback(notice.pending('Guardando sitio y generando su página…'));
      let saved;
      try {
        saved = await persistCurrentSite();
      } catch (error) {
        setFeedback(notice.error(describeError(error, 'No se pudo guardar el sitio')));
        return;
      }
      try {
        const bundle = await apiClient.getStaticSiteBundle(saved.id);
        setGeneratedHtml(bundle.index_html || '');
        await reloadAll();
        setFeedback(notice.success(`Sitio "${bundle.site_name}" guardado y página generada: ya puedes abrirla o descargarla.`, publicPageLink(saved.id)));
      } catch (error) {
        await reloadAll();
        setFeedback(notice.warning(
          `${describeError(error, 'El sitio SÍ se guardó, pero no se pudo generar el archivo de la página')} La página pública ya muestra los cambios.`,
          publicPageLink(saved.id)
        ));
      }
    });

  const downloadGeneratedHtml = () => {
    if (!generatedHtml) return;
    downloadTextFile(generatedHtml, 'index.html', 'text/html;charset=utf-8');
    setFeedback(notice.info('Descarga de index.html iniciada. Revisa la carpeta de descargas de tu navegador.'));
  };

  return {
    sites,
    filteredSites: filterSites(sites, statusFilter, search),
    templates,
    sitesSource,
    catalogSource,
    statusFilter,
    setStatusFilter,
    search,
    setSearch,
    workspaceTab,
    setWorkspaceTab,
    selectedSiteId,
    selectedTemplate,
    form,
    isDirty,
    busyAction,
    setFormField,
    updateVisualSetting,
    addSection,
    updateSection,
    removeSection,
    handleMediaFile,
    generatedHtml,
    showPreview,
    setShowPreview,
    preview,
    applyLoadResults,
    startNewSite,
    changeTemplate,
    openSite,
    saveSite,
    deleteSite,
    saveAndGenerate,
    downloadGeneratedHtml
  };
}
