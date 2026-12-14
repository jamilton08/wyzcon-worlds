/**
 * The site's Worker. Almost everything is a static file from dist/, served without running this.
 * This runs only for the two addresses below (see run_worker_first in wrangler.jsonc) and serves
 * files from the R2 bucket bound as MEDIA.
 *
 *   /media/<path>                    →  worlds/<path>               PUBLIC
 *   /teacher-files/<chapter>/<file>  →  teachers/<chapter>/<file>   signed-in teachers only
 *
 * /media is for big files: narration, video, 3D models. Anyone with the address can fetch them.
 * Never put a paid school's private world, or anything about a student or teacher, under worlds/.
 *
 * /teacher-files is for lecture materials and answer keys. The request must carry a teacher's
 * sign-in (Authorization: Bearer ...), and the Worker asks the API whether that sign-in is good
 * before it sends a byte. The site's pages do this for the teacher (src/site/teach/Resources.jsx);
 * a plain link to one of these addresses gets "sign in".
 *
 * No other key in the bucket can be reached. Both are read-only: GET and HEAD. Files get in with
 * wrangler or the dashboard (see README).
 */
const PREFIX = 'worlds/';
const TEACHER_PREFIX = 'teachers/';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/media/')) return serve(request, env, url.pathname.slice('/media/'.length), PREFIX, false);
    if (url.pathname.startsWith('/teacher-files/')) {
      const no = await notATeacher(request, env);
      if (no) return no;
      return serve(request, env, url.pathname.slice('/teacher-files/'.length), TEACHER_PREFIX, true);
    }
    return env.ASSETS.fetch(request);
  },
};

/** Null when the request carries a good teacher sign-in. Otherwise the answer to send back. */
async function notATeacher(request, env) {
  const deny = (status, text) => new Response(text, { status, headers: { 'Cache-Control': 'no-store', 'WWW-Authenticate': 'Bearer' } });
  const auth = request.headers.get('Authorization') || '';
  if (!/^Bearer [A-Za-z0-9._~+/=_-]{20,300}$/.test(auth)) return deny(401, 'Sign in as a teacher to open this.');
  let answer;
  try {
    answer = await fetch(`${env.API_URL}/api/auth/me/`, { headers: { Authorization: auth, Accept: 'application/json' } });
  } catch {
    return deny(503, 'Could not check your sign-in. Try again in a minute.');
  }
  if (answer.status === 200) return null;
  if (answer.status === 401 || answer.status === 403) return deny(401, 'Sign in as a teacher to open this.');
  return deny(503, 'Could not check your sign-in. Try again in a minute.');
}

async function serve(request, env, rawPath, prefix, isPrivate) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  let path;
  try { path = decodeURIComponent(rawPath); } catch { return notFound(); }
  if (!path || path.endsWith('/') || path.split('/').some((part) => part === '' || part === '.' || part === '..')) return notFound();
  const key = prefix + path;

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
  if (isPrivate) headers.set('Cache-Control', 'private, no-store');          // never kept by a shared cache
  else if (!headers.has('Cache-Control')) headers.set('Cache-Control', 'public, max-age=3600');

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
