/**
 * The site's Worker. Almost everything is a static file from dist/, served without running this.
 * This runs only for /media/* (see run_worker_first in wrangler.jsonc) and serves big files from
 * the R2 bucket: narration, video, 3D models, anything too large or too binary for git.
 *
 *   /media/<path>   →   the object  worlds/<path>  in the bucket bound as MEDIA
 *
 * Only keys under worlds/ can be reached, so nothing else in the bucket is exposed.
 * Everything under worlds/ is PUBLIC: anyone with the address can fetch it. Never put a paid
 * school's private world, or anything about a student or teacher, under that prefix.
 * It is read-only: GET and HEAD. Files get in with wrangler or the dashboard (see README).
 */
const PREFIX = 'worlds/';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/media/')) return media(request, env, url);
    return env.ASSETS.fetch(request);
  },
};

async function media(request, env, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  let path;
  try { path = decodeURIComponent(url.pathname.slice('/media/'.length)); } catch { return notFound(); }
  if (!path || path.endsWith('/') || path.split('/').some((part) => part === '' || part === '.' || part === '..')) return notFound();
  const key = PREFIX + path;

  let object;
  try {
    object = request.method === 'HEAD'
      ? await env.MEDIA.head(key)
      : await env.MEDIA.get(key, { range: request.headers, onlyIf: request.headers });
  } catch {
    // A Range header the file cannot satisfy lands here.
    return new Response('Range not satisfiable', { status: 416 });
  }
  if (!object) return notFound();

  const headers = new Headers();
  object.writeHttpMetadata(headers);                       // content-type and friends, as uploaded
  headers.set('ETag', object.httpEtag);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('X-Content-Type-Options', 'nosniff');
  // A file opened directly as a page gets no scripts and no access to the site's storage.
  headers.set('Content-Security-Policy', "sandbox; default-src 'none'; img-src 'self' data:; media-src 'self'; style-src 'unsafe-inline'");
  if (!headers.has('Cache-Control')) headers.set('Cache-Control', 'public, max-age=3600');

  if (request.method === 'HEAD') { headers.set('Content-Length', String(object.size)); return new Response(null, { headers }); }
  if (!('body' in object) || !object.body) return new Response(null, { status: 304, headers });   // the browser's copy is current

  const r = object.range;
  if (r && request.headers.has('Range')) {
    const tail = r.suffix != null;                         // "the last N bytes"
    const offset = tail ? Math.max(0, object.size - r.suffix) : (r.offset || 0);
    const length = tail ? object.size - offset : (r.length == null ? object.size - offset : r.length);
    if (offset >= object.size || length <= 0) return new Response('Range not satisfiable', { status: 416, headers: { 'Content-Range': `bytes */${object.size}` } });
    headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${object.size}`);
    headers.set('Content-Length', String(length));
    return new Response(object.body, { status: 206, headers });
  }
  headers.set('Content-Length', String(object.size));
  return new Response(object.body, { headers });
}

const notFound = () => new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
