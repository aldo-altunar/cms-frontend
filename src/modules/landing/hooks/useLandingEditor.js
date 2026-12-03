'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/shared/http/apiClient';
import { PUBLIC_LINKS, describeError, hasSameContent, notice } from '@/modules/cms/domain/notices';
import { LANDING_DEFAULTS, normalizeLandingConfig } from '../domain/landingConfig';
import { parseTechs, removeItem, upsertItem } from '../domain/landingItems';

const DEFAULT_TECHS_INPUT = 'React, Next.js';
const EMPTY_ABOUT_DRAFT = { id: null, title: '', body: '' };
const EMPTY_STACK_DRAFT = { id: null, title: '', body: '', techs: DEFAULT_TECHS_INPUT };
const SAVE_REMINDER = 'Pulsa "Guardar cambios" para publicarlo en la página de inicio.';
const PENDING_DETAIL =
  'Se guardaron SOLO en este navegador y se publicarán cuando vuelvas a abrir el CMS con conexión o pulses "Guardar cambios" de nuevo.';
const PENDING_MESSAGE = `Hay cambios de la página de inicio sin publicar. ${PENDING_DETAIL}`;

export function useLandingEditor({ setFeedback }) {
  const [landingData, setLandingData] = useState(LANDING_DEFAULTS);
  const [baseline, setBaseline] = useState(LANDING_DEFAULTS);
  const [source, setSource] = useState('loading');
  const [hasPending, setHasPending] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [aboutDraft, setAboutDraft] = useState(EMPTY_ABOUT_DRAFT);
  const [stackDraft, setStackDraft] = useState(EMPTY_STACK_DRAFT);

  const isDirty = !hasSameContent(landingData, baseline);

  const loadConfig = useCallback(async () => {
    const result = await apiClient.getLandingConfig({ allowSync: true });
    const config = normalizeLandingConfig(result.config);
    setLandingData(config);
    setBaseline(config);
    setSource(result.source);
    setHasPending(Boolean(result.pending));
    if (result.synced) {
      setFeedback(notice.success('Se publicaron los cambios de la página de inicio que estaban pendientes en este navegador.', PUBLIC_LINKS.home));
    } else if (result.syncError && !result.syncError.isNetworkError) {
      setFeedback(notice.error(describeError(result.syncError, 'No se pudieron publicar los cambios pendientes de la página de inicio')));
    }
    return result;
  }, [setFeedback]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => active && loadConfig());
    return () => {
      active = false;
    };
  }, [loadConfig]);

  const retryConnection = async () => {
    if (isDirty && !window.confirm('Al reintentar se cargarán los textos guardados y se descartarán los cambios de esta pantalla. ¿Continuar?')) return;
    setFeedback(notice.pending('Conectando con el servidor…'));
    const result = await loadConfig();
    if (result.source === 'api' && !result.synced) {
      setFeedback(notice.success('Conexión recuperada: estos son los textos publicados de tu página de inicio.'));
    } else if (result.source !== 'api') {
      setFeedback(notice.error('Sigue sin haber conexión con el servidor del CMS. Inténtalo de nuevo en unos minutos.'));
    }
  };

  const updateField = (key) => (event) => setLandingData((previous) => ({ ...previous, [key]: event.target.value }));
  const updateAboutDraft = (key) => (event) => setAboutDraft((previous) => ({ ...previous, [key]: event.target.value }));
  const updateStackDraft = (key) => (event) => setStackDraft((previous) => ({ ...previous, [key]: event.target.value }));

  const saveAboutItem = (event) => {
    event.preventDefault();
    if (!aboutDraft.title.trim()) {
      setFeedback(notice.error('Escribe un título para el bloque de "Sobre mí".'));
      return;
    }
    const fields = { title: aboutDraft.title.trim(), body: aboutDraft.body.trim() };
    setLandingData((previous) => upsertItem(previous, 'aboutItems', aboutDraft.id, fields, Date.now()));
    setFeedback(notice.info(`${aboutDraft.id !== null ? 'Bloque actualizado' : 'Bloque agregado'} en "Sobre mí". ${SAVE_REMINDER}`));
    setAboutDraft(EMPTY_ABOUT_DRAFT);
  };

  const editAboutItem = (item) => setAboutDraft({ id: item.id, title: item.title || '', body: item.body || '' });
  const cancelAboutEdit = () => setAboutDraft(EMPTY_ABOUT_DRAFT);

  const deleteAboutItem = (id) => {
    const item = (landingData.aboutItems || []).find((entry) => entry.id === id);
    if (!window.confirm(`¿Quitar el bloque "${item?.title || ''}" de "Sobre mí"?`)) return;
    setLandingData((previous) => removeItem(previous, 'aboutItems', id));
    if (aboutDraft.id === id) setAboutDraft(EMPTY_ABOUT_DRAFT);
    setFeedback(notice.info(`Bloque quitado de "Sobre mí". ${SAVE_REMINDER}`));
  };

  const saveStackItem = (event) => {
    event.preventDefault();
    if (!stackDraft.title.trim()) {
      setFeedback(notice.error('Escribe un título para la tarjeta de "Conocimientos y herramientas".'));
      return;
    }
    const fields = { title: stackDraft.title.trim(), body: stackDraft.body.trim(), techs: parseTechs(stackDraft.techs) };
    setLandingData((previous) => upsertItem(previous, 'stackItems', stackDraft.id, fields, Date.now()));
    setFeedback(notice.info(`${stackDraft.id !== null ? 'Tarjeta actualizada' : 'Tarjeta agregada'} en "Conocimientos y herramientas". ${SAVE_REMINDER}`));
    setStackDraft(EMPTY_STACK_DRAFT);
  };

  const editStackItem = (item) =>
    setStackDraft({
      id: item.id,
      title: item.title || '',
      body: item.body || '',
      techs: Array.isArray(item.techs) ? item.techs.join(', ') : ''
    });
  const cancelStackEdit = () => setStackDraft({ ...EMPTY_STACK_DRAFT, techs: '' });

  const deleteStackItem = (id) => {
    const item = (landingData.stackItems || []).find((entry) => entry.id === id);
    if (!window.confirm(`¿Quitar la tarjeta "${item?.title || ''}" de "Conocimientos y herramientas"?`)) return;
    setLandingData((previous) => removeItem(previous, 'stackItems', id));
    if (stackDraft.id === id) setStackDraft((previous) => ({ ...previous, id: null, title: '', body: '' }));
    setFeedback(notice.info(`Tarjeta quitada de "Conocimientos y herramientas". ${SAVE_REMINDER}`));
  };

  const saveLanding = useCallback(async () => {
    if (isSaving) return;
    if (source === 'unavailable') {
      setFeedback(notice.error('No se puede guardar: no se cargaron tus textos reales y guardar ahora podría reemplazarlos. Pulsa "Reintentar conexión".'));
      return;
    }
    setIsSaving(true);
    setFeedback(notice.pending('Guardando la página de inicio…'));
    try {
      const result = await apiClient.saveLandingConfig(landingData);
      setLandingData(result.config);
      setBaseline(result.config);
      setSource(result.source);
      setHasPending(Boolean(result.pending));
      if (result.source === 'api') {
        window.dispatchEvent(new Event('cms-landing-updated'));
        void apiClient.recordActivity('update_landing', '/');
        setFeedback(notice.success('Página de inicio guardada y publicada: los cambios ya se ven en la web.', PUBLIC_LINKS.home));
      } else {
        setFeedback(notice.warning(`Sin conexión con el servidor: los cambios NO están publicados. ${PENDING_DETAIL}`));
      }
    } catch (error) {
      setFeedback(notice.error(describeError(error, 'No se pudo guardar la página de inicio')));
    } finally {
      setIsSaving(false);
    }
  }, [isSaving, landingData, setFeedback, source]);

  return {
    landingData,
    source,
    hasPending,
    isDirty,
    isSaving,
    pendingMessage: PENDING_MESSAGE,
    retryConnection,
    updateField,
    aboutDraft,
    updateAboutDraft,
    saveAboutItem,
    editAboutItem,
    cancelAboutEdit,
    deleteAboutItem,
    stackDraft,
    updateStackDraft,
    saveStackItem,
    editStackItem,
    cancelStackEdit,
    deleteStackItem,
    saveLanding
  };
}
