import Image from 'next/image';
import { getPostBlocks } from '@/modules/posts/domain/postContent';

export default function PostCard({ post, onRead, showStatus = false }) {
  const blocks = getPostBlocks(post);
  const coverImage = blocks.find((block) => block.type === 'image' && block.url)?.url;
  // Las etiquetas pueden guardarse con o sin «#»; se muestran siempre con una sola.
  const tags = Array.isArray(post.tags)
    ? [...new Set(post.tags.map((tag) => String(tag).trim().replace(/^#+/, '')).filter(Boolean))]
    : [];

  return (
    <article className="post-card">
      <div className="post-card-body">
        {coverImage && (
          <Image
            className="post-cover-image"
            src={coverImage}
            alt={`Portada: ${post.title}`}
            width={1200}
            height={600}
            unoptimized
          />
        )}
        <div className="post-card-meta">
          <span className="post-category">{post.category || 'Ingenieria & UX'}</span>
          {showStatus && (
            <span className={`post-status-badge ${post.status}`}>
              {post.status === 'draft' ? 'Borrador' : 'Publicado'}
            </span>
          )}
        </div>
        <div className="code-preview">
          <code>
            {'// ID '}
            {post.id}
            {' - '}
            {post.author || 'Aldo Cruz Altunar'}
            <br />
            <span className="code-keyword">const</span> <span className="code-var">caseStudy</span> = &#123;
            <br />
            &nbsp;&nbsp;title: <span className="code-string">&quot;{post.title}&quot;</span>
            <br />
            &#125;;
          </code>
        </div>
        <h2 className="post-title">{post.title}</h2>
        <p className="post-excerpt">{post.excerpt}</p>
        {tags.length > 0 && (
          <div className="post-tags" aria-label="Etiquetas">
            {tags.map((tag) => (
              <span className="tech-tag" key={tag}>#{tag}</span>
            ))}
          </div>
        )}
      </div>

      <div className="post-footer">
        <span className="post-meta">Por {post.author || 'Aldo Cruz'}</span>
        <button type="button" className="read-btn" onClick={() => onRead(post)}>
          Leer artículo &rarr;
        </button>
      </div>
    </article>
  );
}