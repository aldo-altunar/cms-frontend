'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/shared/ui/Navbar';
import PostCard from '@/modules/posts/ui/PostCard';
import PostModal from '@/modules/posts/ui/PostModal';
import { apiClient } from '@/shared/http/apiClient';
import '@/styles/blog.css';

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [source, setSource] = useState('loading');
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    let active = true;
    let latestRequest = 0;
    const fetchPosts = async () => {
      const requestId = ++latestRequest;
      const result = await apiClient.getPosts({ status: 'published' });
      if (!active || requestId !== latestRequest) return;
      const publishedPosts = Array.isArray(result.posts)
        ? result.posts.filter((post) => post.status === 'published')
        : [];
      setPosts(publishedPosts);
      setSource(result.source || 'api');
      setSelectedPost((current) =>
        current ? publishedPosts.find((post) => post.id === current.id) || null : null
      );
    };

    fetchPosts();
    const intervalId = window.setInterval(fetchPosts, 5000);
    void apiClient.recordActivity('navigation_view', '/blog');
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <section className="blog-header">
          <div className="container">
            <div className="blog-header-top">
              <span className="section-tag blog-eyebrow">02 / PROYECTOS &amp; DEV-BLOG</span>
              <span className={`api-status-pill ${source === 'api' ? 'online' : ''}`}>
                {source === 'loading' && 'Cargando artículos…'}
                {source === 'api' && 'Artículos al día'}
                {source === 'fallback' && 'Sin conexión: artículos de ejemplo'}
              </span>
            </div>
            <h1 className="section-title blog-page-title">Código que entiende a las personas</h1>
            <p className="blog-page-subtitle">
              Artículos técnicos, arquitectura de software y casos de estudio sobre usabilidad.
            </p>
          </div>
        </section>

        <section className="container">
          {posts.length > 0 ? (
            <div className="blog-grid">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} onRead={setSelectedPost} />
              ))}
            </div>
          ) : (
            <p className="blog-empty-state" role="status">
              {source === 'loading'
                ? 'Cargando publicaciones…'
                : source === 'api'
                  ? 'Todavía no hay artículos publicados.'
                  : 'No se pudo conectar con el blog y no hay artículos de respaldo. Intenta de nuevo en unos minutos.'}
            </p>
          )}
        </section>
      </main>

      <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />

      <footer className="footer">
        <div className="container">
          <p>&copy; 2026 Aldo Cruz Altunar — Dev-Blog Desacoplado (Next.js + FastAPI).</p>
        </div>
      </footer>
    </>
  );
}