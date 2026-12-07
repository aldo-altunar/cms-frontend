export function parsePostContent(rawContent) {
  const lines = String(rawContent || '').split(/\r?\n/);
  const blocks = [];
  let inCode = false;
  let codeLines = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (inCode) {
        blocks.push({ type: 'code', code: codeLines.join('\n') });
        inCode = false;
        codeLines = [];
      } else {
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
    } else if (line.startsWith('### ')) {
      blocks.push({ type: 'h3', text: line.replace(/^###\s+/, '') });
    } else if (line.startsWith('## ')) {
      blocks.push({ type: 'h2', text: line.replace(/^##\s+/, '') });
    } else if (line.startsWith('> ')) {
      blocks.push({ type: 'callout', text: line.replace(/^>\s+/, '') });
    } else if (/^\[imagen\]:/i.test(line)) {
      blocks.push({ type: 'image', url: line.replace(/^\[imagen\]:\s*/i, '').trim() });
    } else if (/^\[video\]:/i.test(line)) {
      blocks.push({ type: 'video', url: line.replace(/^\[video\]:\s*/i, '').trim() });
    } else if (line.trim()) {
      blocks.push({ type: 'paragraph', text: line });
    }
  }

  if (inCode && codeLines.length) {
    blocks.push({ type: 'code', code: codeLines.join('\n') });
  }

  return blocks;
}

export function getPostBlocks(post) {
  const savedBlocks = Array.isArray(post?.blocks)
    ? post.blocks.filter((block) => block && typeof block === 'object')
    : [];
  const containsLegacyMarker = savedBlocks.some((block) => {
    if (block.type === 'image') return /^\[imagen\]:/i.test(String(block.url || ''));
    if (block.type === 'video') return /^\[video\]:/i.test(String(block.url || ''));
    return false;
  });

  return savedBlocks.length > 0 && !containsLegacyMarker
    ? savedBlocks
    : parsePostContent(post?.content || post?.excerpt || '');
}

export function getYouTubeEmbedUrl(url) {
  if (!url) return '';

  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== 'https:') return '';
    if (parsedUrl.hostname === 'youtu.be') {
      const videoId = parsedUrl.pathname.slice(1).split('/')[0];
      return /^[A-Za-z0-9_-]{11}$/.test(videoId) ? `https://www.youtube.com/embed/${videoId}` : '';
    }
    if (
      (parsedUrl.hostname === 'youtube.com' || parsedUrl.hostname === 'www.youtube.com') &&
      parsedUrl.pathname === '/watch'
    ) {
      const videoId = parsedUrl.searchParams.get('v');
      return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId) ? `https://www.youtube.com/embed/${videoId}` : '';
    }
  } catch {
    return '';
  }

  return '';
}
