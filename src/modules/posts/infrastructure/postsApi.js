import { requestJson } from '@/shared/http/httpClient';
import { FALLBACK_POSTS } from '../domain/fallbackPosts';

export const postsApi = {
  async getPosts({ status, fallback = true } = {}) {
    try {
      const query = status ? `?status=${encodeURIComponent(status)}` : '';
      const posts = await requestJson(`/posts${query}`, { cache: 'no-store', errorMessage: 'Error al obtener posts' });
      return { posts, source: 'api' };
    } catch {
      const filtered = status ? FALLBACK_POSTS.filter((post) => post.status === status) : FALLBACK_POSTS;
      return { posts: fallback ? filtered : [], source: 'fallback' };
    }
  },

  createPost(postData) {
    return requestJson('/posts', { method: 'POST', body: postData, errorMessage: 'No se pudo crear la publicacion' });
  },

  updatePost(id, postData) {
    return requestJson(`/posts/${id}`, { method: 'PUT', body: postData, errorMessage: 'No se pudo actualizar la publicacion' });
  },

  deletePost(id) {
    return requestJson(`/posts/${id}`, { method: 'DELETE', errorMessage: 'No se pudo eliminar la publicacion' });
  }
};
