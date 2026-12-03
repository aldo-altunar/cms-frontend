'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/shared/http/apiClient';
import { EMPTY_NOTICE, notice } from '@/modules/cms/domain/notices';

export const POSTS_API_ERROR =
  'No se pudo cargar la lista de artículos: no hay conexión con el servidor del CMS. Lo que ves puede no estar actualizado; no guardes hasta que vuelva la conexión.';
const POLL_INTERVAL_MS = 5000;

export function usePosts({ setFeedback }) {
  const [posts, setPosts] = useState([]);
  const [source, setSource] = useState('loading');

  const applyPostsResult = useCallback((result) => {
    if (result.status === 'fulfilled') {
      setPosts(Array.isArray(result.value?.posts) ? result.value.posts : []);
      setSource(result.value?.source || 'api');
      if (result.value?.source === 'fallback') {
        setFeedback((previous) => (previous.type === 'error' ? previous : notice.error(POSTS_API_ERROR)));
      }
    } else {
      setSource('fallback');
      setFeedback(notice.error(POSTS_API_ERROR));
    }
  }, [setFeedback]);

  useEffect(() => {
    let active = true;
    const refreshPosts = async () => {
      const result = await apiClient.getPosts({ fallback: false });
      if (!active) return;
      setSource(result.source || 'api');
      setPosts(Array.isArray(result.posts) ? result.posts : []);
      if (result.source === 'fallback') {
        setFeedback((previous) => (previous.type === 'error' || previous.type === 'pending' ? previous : notice.error(POSTS_API_ERROR)));
      } else {
        setFeedback((previous) => (previous.message === POSTS_API_ERROR ? EMPTY_NOTICE : previous));
      }
    };
    const intervalId = window.setInterval(refreshPosts, POLL_INTERVAL_MS);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [setFeedback]);

  return { posts, source, applyPostsResult };
}
