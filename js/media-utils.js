/**
 * Utilidades compartidas de medios: normalización de videos (Google Drive, YouTube, MP4)
 * y compresión de imágenes a formato .webp en el navegador.
 */

export function parseVideoUrl(rawUrl) {
  const raw = String(rawUrl || '').trim();
  if (!raw) return null;

  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  const path = parsed.pathname;

  // Google Drive: /file/d/<ID>/view, /open?id=<ID>, /uc?id=<ID>
  if (host === 'drive.google.com' || host === 'docs.google.com') {
    const fileMatch = path.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const idParam = parsed.searchParams.get('id');
    const fileId = fileMatch?.[1] || idParam;
    if (!fileId || !/^[a-zA-Z0-9_-]+$/.test(fileId)) return null;

    return {
      type: 'iframe',
      provider: 'Google Drive',
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      originalUrl: raw,
    };
  }

  // YouTube / Shorts / youtu.be
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = path.replace(/^\/+/, '').split('/')[0];
    } else if (path.startsWith('/shorts/')) {
      videoId = path.split('/')[2] || '';
    } else if (path.startsWith('/embed/')) {
      videoId = path.split('/')[2] || '';
    } else {
      videoId = parsed.searchParams.get('v') || '';
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;

    return {
      type: 'iframe',
      provider: 'YouTube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
      thumbUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      originalUrl: raw,
    };
  }

  // MP4 / WebM / OGG directo (solo HTTPS para evitar contenido mixto)
  if (parsed.protocol === 'https:' && /\.(mp4|webm|ogg)$/i.test(path)) {
    return {
      type: 'video',
      provider: 'MP4',
      embedUrl: parsed.toString(),
      originalUrl: raw,
    };
  }

  return null;
}

export function normalizeVideosList(rawVideos) {
  if (!Array.isArray(rawVideos)) return [];
  const results = [];
  for (const entry of rawVideos) {
    const url = typeof entry === 'string' ? entry : entry?.url;
    const titulo = typeof entry === 'object' && entry?.titulo ? String(entry.titulo).trim() : '';
    const parsed = parseVideoUrl(url);
    if (!parsed) continue;
    results.push({
      ...parsed,
      url: parsed.originalUrl,
      titulo: titulo || `Video (${parsed.provider})`,
    });
  }
  return results;
}

export async function compressImageToWebp(file, { maxSize = 1000, quality = 0.84 } = {}) {
  const bitmap = await loadImageSource(file);
  const srcWidth = bitmap.width;
  const srcHeight = bitmap.height;

  const scale = Math.min(1, maxSize / Math.max(srcWidth, srcHeight));
  const targetWidth = Math.max(1, Math.round(srcWidth * scale));
  const targetHeight = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

  if (typeof bitmap.close === 'function') {
    bitmap.close();
  }

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('No se pudo convertir la imagen a WebP'))),
      'image/webp',
      quality
    );
  });

  return blob;
}

async function loadImageSource(file) {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(file);
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada'));
      el.src = objectUrl;
    });
    return img;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
