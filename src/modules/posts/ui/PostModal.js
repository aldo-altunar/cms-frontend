'use client';

import { useEffect, useId, useRef } from 'react';
import Image from 'next/image';
import { getPostBlocks, getYouTubeEmbedUrl } from '@/modules/posts/domain/postContent';

const FOCUSABLE = 'a[href], button:not([disabled]), iframe, video[controls], [tabindex]:not([tabindex="-1"])';

export default function PostModal({ post, onClose }) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const isOpen = Boolean(post);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Al abrir: mueve el foco al lector, lo retiene dentro y permite cerrar con Escape.
  // Al cerrar: devuelve el foco al control que abrió el lector.
  useEffect(() => {
    if (!isOpen) return undefined;
    const previouslyFocused = document.activeElement;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll(FOCUSABLE)];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [isOpen]);

  if (!post) return null;

  const blocks = getPostBlocks(post);

  return (
    <div
      className="reader-modal open"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="reader-dialog" ref={dialogRef}>
        <div className="reader-header">
          <div>
            <span className="section-tag reader-eyebrow">
              CASO DE ESTUDIO #{post.id} &bull; {post.author || 'Aldo Cruz Altunar'}
            </span>
            <h2 className="reader-title" id={titleId}>
              {post.title}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="close-modal-btn"
            aria-label="Cerrar artículo"
            title="Cerrar (Esc)"
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        <div className="reader-body">
          {blocks.map((block, idx) => {
            if (block.type === 'h1' || block.type === 'h2' || block.type === 'h3') {
              return (
                <h3
                  key={idx}
                  className={block.type === 'h3' ? 'reader-heading reader-heading-sub' : 'reader-heading'}
                >
                  {block.text}
                </h3>
              );
            }
            if (block.type === 'callout') {
              return (
                <div key={idx} className="reader-callout">
                  {block.text}
                </div>
              );
            }
            if (block.type === 'code') {
              return (
                <pre key={idx} className="code-preview reader-code">
                  <code>{block.code}</code>
                </pre>
              );
            }
            if (block.type === 'image' && block.url) {
              return (
                <figure key={idx} className="reader-figure">
                  <Image
                    src={block.url}
                    alt={block.caption || 'Imagen del artículo'}
                    width={1200}
                    height={600}
                    unoptimized
                    className="reader-image"
                  />
                  {block.caption && (
                    <figcaption className="reader-figcaption">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              );
            }
            if (block.type === 'video' && block.url) {
              const ytUrl = getYouTubeEmbedUrl(block.url);
              return (
                <div key={idx} className="reader-media">
                  {ytUrl ? (
                    <iframe
                      src={ytUrl}
                      title={block.caption || 'Video'}
                      className="reader-video-embed"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={block.url}
                      controls
                      className="reader-video"
                    />
                  )}
                </div>
              );
            }
            return (
              <p key={idx} className="reader-paragraph">
                {block.text}
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
}
