'use client';

import { useCallback, useState } from 'react';
import { apiClient } from '@/shared/http/apiClient';
import { MAX_IMAGE_BYTES, readFileAsDataUrl, takeSelectedFile } from '@/shared/files/readFileAsDataUrl';
import { PUBLIC_LINKS, describeError, hasSameContent, notice } from '@/modules/cms/domain/notices';
import {
  INITIAL_ARTICLE,
  POST_STATUS,
  SNIPPET_LABELS,
  articleFromPost,
  articleOutline,
  blankArticle,
  buildPostPayload,
  buildPreviewPost,
  buildSnippet,
  insertSnippet,
  exampleArticle,
  isArticleComplete,
  isValidImageUrl,
  readingStats,
  uxCaseArticle
} from '../domain/articleDraft';

const DISCARD_PROMPT = 'Hay cambios sin guardar en el artículo. ¿Quieres descartarlos?';

export function useArticleEditor({ setFeedback, reloadAll, activitySiteId, navigate, onEditStart }) {
  const [article, setArticle] = useState(INITIAL_ARTICLE);
  const [baseline, setBaseline] = useState(INITIAL_ARTICLE);
  const [isSaving, setIsSaving] = useState(false);
  const [coverInput, setCoverInput] = useState('');
  const [studioMode, setStudioMode] = useState('split');
  const [articleTab, setArticleTab] = useState('write');
  const [configTab, setConfigTab] = useState('publish');
  const [showOptions, setShowOptions] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  const isDirty = !hasSameContent(article, baseline);
  const savedStatus = baseline.editingId ? baseline.status : null;
  const confirmDiscard = () => !isDirty || window.confirm(DISCARD_PROMPT);

  const setField = (key) => (value) => setArticle((previous) => ({ ...previous, [key]: value }));

  // Inserta la sección donde está el cursor del campo Contenido (selection = {start, end, content}).
  // Devuelve el rango a seleccionar para que el componente coloque el cursor.
  const insertSectionSnippet = (kind, selection, customUrl = '') => {
    const snippet = buildSnippet(kind, customUrl);
    const result = insertSnippet(article.content, snippet, selection, !customUrl);
    setArticle((previous) => ({
      ...previous,
      content: insertSnippet(previous.content, snippet, selection, !customUrl).content
    }));
    const where = result.atCursor ? 'donde estaba el cursor' : 'al final del contenido';
    setFeedback(notice.info(`Sección "${SNIPPET_LABELS[kind] || kind}" insertada ${where}. Guarda para conservarla.`));
    return result;
  };

  const readMedia = (event, accepts, onLoad) => {
    const file = takeSelectedFile(event);
    if (!file) return;
    if (!accepts.some((prefix) => file.type.startsWith(prefix))) {
      setFeedback(notice.error(`"${file.name}" no es un archivo válido. Elige una imagen.`));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFeedback(notice.error(`"${file.name}" supera el límite de 2 MB. Elige una imagen más pequeña.`));
      return;
    }
    readFileAsDataUrl(
      file,
      (dataUrl) => onLoad(file, dataUrl),
      () => setFeedback(notice.error(`No se pudo leer "${file.name}". Prueba con otro archivo.`))
    );
  };

  const handleCoverFile = (event) =>
    readMedia(event, ['image/'], (file, dataUrl) => {
      setField('coverUrl')(dataUrl);
      setFeedback(notice.info(`Portada "${file.name}" lista. Guarda el artículo para conservarla.`));
    });

  const handleSectionMediaFile = (event, selection, onInserted) =>
    readMedia(event, ['image/'], (file, dataUrl) => {
      const result = insertSectionSnippet('image', selection, dataUrl);
      onInserted?.(result);
    });

  const applyCoverInput = () => {
    const url = coverInput.trim();
    if (!url) {
      setFeedback(notice.error('Escribe o pega la dirección de una imagen antes de pulsar Aplicar.'));
      return;
    }
    if (!isValidImageUrl(url)) {
      setFeedback(notice.error('La dirección de la imagen debe empezar por http:// o https://.'));
      return;
    }
    setField('coverUrl')(url);
    setCoverInput('');
    setFeedback(notice.info('Portada aplicada. Guarda el artículo para conservarla.'));
  };

  const removeCover = () => {
    setField('coverUrl')('');
    setFeedback(notice.info('Portada quitada. Guarda el artículo para aplicar el cambio.'));
  };

  const startNewDraft = (build) => {
    setArticle(build);
    setBaseline((previous) => blankArticle({ ...previous, author: article.author }));
    setCoverInput('');
  };

  const loadExample = () => {
    if (!confirmDiscard()) return;
    startNewDraft(exampleArticle);
    setArticleTab('write');
    setFeedback(notice.info('Ejemplo cargado en el editor. Es un artículo nuevo: aún no está guardado.'));
  };

  const loadUxCaseTemplate = () => {
    if (!confirmDiscard()) return;
    startNewDraft(uxCaseArticle);
    navigate('blog', '/admin/blog/ux-template');
    setArticleTab('write');
    setFeedback(notice.info('Plantilla de caso UX cargada. Es un artículo nuevo: aún no está guardado.'));
  };

  const clearEditor = () => {
    const blank = blankArticle(article);
    setArticle(blank);
    setBaseline(blank);
    setPreviewModalOpen(false);
    setCoverInput('');
  };

  const resetEditor = () => {
    if (!confirmDiscard()) return false;
    clearEditor();
    setFeedback(notice.info('Editor en blanco: estás escribiendo un artículo nuevo.'));
    return true;
  };

  const savePost = useCallback(async (targetStatus) => {
    if (isSaving) return;
    if (!isArticleComplete(article)) {
      setFeedback(notice.error('Completa título, resumen y contenido antes de guardar o publicar. No se guardó nada.'));
      if (studioMode === 'preview') setStudioMode('split');
      setArticleTab('write');
      return;
    }

    const isPublishing = targetStatus === POST_STATUS.PUBLISHED;
    const wasPublished = baseline.editingId && baseline.status === POST_STATUS.PUBLISHED;
    const payload = buildPostPayload(article, targetStatus);
    setIsSaving(true);
    setFeedback(notice.pending(isPublishing ? 'Publicando artículo…' : 'Guardando borrador…'));
    try {
      let saved;
      if (article.editingId) {
        saved = await apiClient.updatePost(article.editingId, payload);
        void apiClient.recordActivity('update_post', `post#${article.editingId}`, activitySiteId);
      } else {
        saved = await apiClient.createPost(payload);
        void apiClient.recordActivity('create_post', `post#${saved.id}`, activitySiteId);
      }
      setArticle((current) => ({ ...current, editingId: saved.id, status: targetStatus }));
      setBaseline({ ...article, editingId: saved.id, status: targetStatus });
      await reloadAll();
      if (isPublishing) {
        setFeedback(notice.success(`Artículo #${saved.id} publicado: ya se ve en el Dev-Blog.`, PUBLIC_LINKS.blog));
      } else if (wasPublished) {
        setFeedback(notice.warning(`Artículo #${saved.id} guardado como borrador: ya NO aparece en el Dev-Blog.`));
      } else {
        setFeedback(notice.success(`Borrador #${saved.id} guardado. Es privado: no aparece en el Dev-Blog.`));
      }
    } catch (error) {
      setFeedback(notice.error(describeError(error, isPublishing ? 'No se pudo publicar' : 'No se pudo guardar el borrador')));
    } finally {
      setIsSaving(false);
    }
  }, [activitySiteId, article, baseline, isSaving, reloadAll, setFeedback, studioMode]);

  const startEdit = (post) => {
    if (post.id !== article.editingId && !confirmDiscard()) return;
    const loaded = articleFromPost(post);
    onEditStart();
    setArticleTab('write');
    setPreviewModalOpen(false);
    setConfigTab('publish');
    setArticle(loaded);
    setBaseline(loaded);
    setCoverInput('');
    setFeedback(notice.info(`Editando artículo #${post.id}. Los cambios no se aplican hasta que guardes.`));
  };

  const deletePost = async (id, postTitle, postStatus) => {
    if (!window.confirm(`¿Eliminar definitivamente "${postTitle}" (#${id})? Esta acción no se puede deshacer.`)) return;
    setFeedback(notice.pending(`Eliminando artículo #${id}…`));
    try {
      await apiClient.deletePost(id);
      void apiClient.recordActivity('delete_post', `post#${id}`, activitySiteId);
      if (article.editingId === id) clearEditor();
      await reloadAll();
      setFeedback(notice.success(
        postStatus === POST_STATUS.PUBLISHED
          ? `Artículo #${id} eliminado. Ya no aparece en el Dev-Blog.`
          : `Artículo #${id} eliminado.`
      ));
    } catch (error) {
      setFeedback(notice.error(describeError(error, `No se pudo eliminar el artículo #${id}`)));
    }
  };

  const stats = readingStats(article);

  return {
    article,
    setField,
    isDirty,
    isSaving,
    savedStatus,
    coverInput,
    setCoverInput,
    applyCoverInput,
    removeCover,
    studioMode,
    setStudioMode,
    articleTab,
    setArticleTab,
    configTab,
    setConfigTab,
    showOptions,
    setShowOptions,
    previewModalOpen,
    setPreviewModalOpen,
    insertSectionSnippet,
    handleCoverFile,
    handleSectionMediaFile,
    loadExample,
    loadUxCaseTemplate,
    resetEditor,
    savePost,
    startEdit,
    deletePost,
    previewPost: buildPreviewPost(article),
    outline: articleOutline(article.content),
    wordCount: stats.words,
    readMinutes: stats.minutes
  };
}
