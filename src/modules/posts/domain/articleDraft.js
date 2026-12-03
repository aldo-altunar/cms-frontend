import { getPostBlocks, parsePostContent } from './postContent';

export const POST_STATUS = { DRAFT: 'draft', PUBLISHED: 'published' };
export const DEFAULT_AUTHOR = 'Aldo Cruz Altunar';
export const DEFAULT_CATEGORY = 'Ingenieria & UX';
const DEFAULT_TAGS = 'nextjs, fastapi, postgresql';
const READING_WORDS_PER_MINUTE = 200;

export const INITIAL_ARTICLE = {
  editingId: null,
  title: '',
  author: DEFAULT_AUTHOR,
  status: POST_STATUS.DRAFT,
  category: DEFAULT_CATEGORY,
  tagsInput: DEFAULT_TAGS,
  excerpt: '',
  content: '',
  coverUrl: ''
};

export const SNIPPET_LABELS = {
  paragraph: 'Párrafo',
  h2: 'Subtítulo',
  h3: 'Subsección',
  code: 'Código',
  callout: 'Nota',
  image: 'Imagen',
  video: 'Video'
};

export function blankArticle(previous) {
  return {
    ...previous,
    editingId: null,
    title: '',
    coverUrl: '',
    status: POST_STATUS.DRAFT,
    category: DEFAULT_CATEGORY,
    tagsInput: DEFAULT_TAGS,
    excerpt: '',
    content: ''
  };
}

export function exampleArticle(previous) {
  return {
    ...previous,
    editingId: null,
    coverUrl: '',
    status: POST_STATUS.DRAFT,
    title: 'Caching HTTP en APIs modernas: ETag, Cache-Control y validación condicional',
    category: 'Backend & APIs',
    tagsInput: 'http, typescript, performance, nodejs',
    excerpt:
      'Aprende a reducir la latencia y ahorrar ancho de banda combinando cabeceras de caché estándar con validación condicional.',
    content:
      '## 1. Middleware de validación condicional\nUno de los errores comunes al diseñar APIs es devolver siempre la carga completa cuando el recurso no ha cambiado.\n\n> Nota: Usa max-age cuando el dato tolera cierto desfase y ETag cuando necesites validación exacta.\n\n```typescript\nexport function checkCache(etag: string, ifNoneMatch?: string) {\n  return ifNoneMatch === etag ? 304 : 200;\n}\n```'
  };
}

export function uxCaseArticle(previous) {
  return {
    ...previous,
    editingId: null,
    coverUrl: '',
    status: POST_STATUS.PUBLISHED,
    title: 'Caso de estudio UX: reducción de fricción en flujos clave',
    category: 'UX & Accesibilidad',
    tagsInput: 'ux, caso-estudio, usabilidad, accesibilidad',
    excerpt: 'Problema detectado, hallazgos con usuarios, solución de interfaz y resultado medible del flujo.',
    content:
      '## 1. Contexto y problema del usuario\nDescribe qué tarea intentaba completar el usuario y dónde se atoraba o abandonaba el flujo.\n\n## 2. Hallazgos de usabilidad\nResume las observaciones principales de pruebas o revisión heurística.\n\n> Hallazgo UX: La falta de retroalimentación inmediata y objetivos táctiles pequeños generaban errores y dudas.\n\n## 3. Solución aplicada\nExplica los cambios de jerarquía, textos claros, estados visibles y accesibilidad.'
  };
}

export function articleFromPost(post) {
  const postContent = post.content || '';
  const firstContentBlock = getPostBlocks(post).find(
    (block) => block.type !== 'paragraph' || block.text?.trim()
  );
  const hasCover = firstContentBlock?.type === 'image' && firstContentBlock.url;
  return {
    editingId: post.id,
    title: post.title,
    author: post.author || DEFAULT_AUTHOR,
    status: post.status || POST_STATUS.PUBLISHED,
    category: post.category || DEFAULT_CATEGORY,
    tagsInput: Array.isArray(post.tags) && post.tags.length ? post.tags.join(', ') : '',
    excerpt: post.excerpt || '',
    coverUrl: hasCover ? firstContentBlock.url : '',
    content: hasCover ? postContent.replace(/^\s*\[imagen\]:[^\r\n]*(?:\r?\n){0,2}/i, '') : postContent
  };
}

export function composeContent(coverUrl, content) {
  return coverUrl ? `[imagen]: ${coverUrl}\n\n${content.trim()}` : content.trim();
}

export function isValidImageUrl(url) {
  return /^https?:\/\/\S+$/i.test(url);
}

export function isArticleComplete(article) {
  return Boolean(article.title.trim() && article.excerpt.trim() && article.content.trim());
}

// Guarda las etiquetas sin «#» inicial: la tarjeta lo añade al mostrarlas.
function splitTags(tagsInput) {
  return [
    ...new Set(
      tagsInput
        .split(',')
        .map((tag) => tag.trim().replace(/^#+/, '').trim())
        .filter(Boolean)
    )
  ];
}

export function buildPostPayload(article, status) {
  const content = composeContent(article.coverUrl, article.content);
  return {
    title: article.title.trim(),
    status,
    category: article.category.trim() || DEFAULT_CATEGORY,
    tags: splitTags(article.tagsInput.toLowerCase()),
    author: article.author.trim(),
    excerpt: article.excerpt.trim(),
    content,
    blocks: parsePostContent(content)
  };
}

export function buildPreviewPost(article) {
  const content = composeContent(article.coverUrl, article.content);
  return {
    id: article.editingId || 'PREVIEW',
    title: article.title || 'Título del artículo',
    status: article.status,
    category: article.category || DEFAULT_CATEGORY,
    tags: splitTags(article.tagsInput),
    author: article.author || DEFAULT_AUTHOR,
    excerpt: article.excerpt || 'Resumen del artículo que aparecerá en la vista previa.',
    content,
    blocks: parsePostContent(content)
  };
}

export function readingStats(article) {
  const words = `${article.title} ${article.excerpt} ${article.content}`.trim().split(/\s+/).filter(Boolean).length;
  return { words, minutes: Math.max(1, Math.ceil(words / READING_WORDS_PER_MINUTE)) };
}

export function articleOutline(content) {
  return parsePostContent(content).filter((block) => block.type === 'h2' || block.type === 'h3');
}

export function buildSnippet(kind, customUrl = '') {
  const snippets = {
    paragraph: '\nEscribe aquí un nuevo párrafo para el artículo.\n',
    h2: '\n## Nuevo subtítulo (H2)\n',
    h3: '\n### Subsección (H3)\n',
    code: '\n```javascript\nconst ejemplo = "código limpio";\nconsole.log(ejemplo);\n```\n',
    callout: '\n> Nota: Punto clave o recomendación técnica del artículo.\n',
    image: `\n[imagen]: ${customUrl || 'https://placehold.co/1200x600'}\n`,
    video: `\n[video]: ${customUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'}\n`
  };
  return snippets[kind] || '\n';
}

const SNIPPET_PREFIX = /^(#{2,3} |> |\[imagen\]: |\[video\]: )/;

/**
 * Inserta una sección en la posición del cursor. Si hay texto seleccionado, la sección se
 * inserta después de la selección: nunca borra texto de la persona.
 * `selection` es {start, end, content}: solo se usa si `content` coincide con el texto actual;
 * si no hay cursor válido, la sección se agrega al final, como antes.
 * Devuelve el contenido nuevo y el rango que conviene seleccionar: el texto de ejemplo de la
 * sección, para que la persona escriba encima, o el final de la sección si ya trae su contenido.
 */
export function insertSnippet(content, snippet, selection, selectPlaceholder = true) {
  const body = snippet.replace(/^\n+|\n+$/g, '');
  const hasCursor = Boolean(selection) && selection.content === content;
  const end = hasCursor
    ? Math.min(Math.max(selection.end ?? selection.start, 0), content.length)
    : content.length;
  const before = content.slice(0, end);
  const after = content.slice(end);
  const lead = before === '' || before.endsWith('\n') ? '' : '\n';
  const trail = after.startsWith('\n') ? '' : '\n';
  const bodyStart = before.length + lead.length;

  let selectFrom = body.length;
  let selectTo = body.length;
  if (selectPlaceholder) {
    if (body.startsWith('```')) {
      selectFrom = body.indexOf('\n') + 1;
      selectTo = body.lastIndexOf('\n');
    } else {
      selectFrom = body.match(SNIPPET_PREFIX)?.[0].length || 0;
    }
  }

  return {
    content: `${before}${lead}${body}${trail}${after}`,
    selectionStart: bodyStart + selectFrom,
    selectionEnd: bodyStart + selectTo,
    atCursor: hasCursor && end < content.length
  };
}
