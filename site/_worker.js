// Cloudflare Pages Advanced Mode worker. FFmpeg assets are fetched server-side
// and exposed under this site's origin, so browser Workers and module imports
// never point directly at jsDelivr. Responses are cached at Cloudflare's edge.
const ALLOWED_PACKAGES = new Set(['ffmpeg', 'core', 'core-mt', 'util']);
const VERSION_RE = /^\d+\.\d+\.\d+$/;

function ffmpegUpstream(pathname) {
  const parts = pathname.slice('/ffmpeg/'.length).split('/');
  const packageName = parts.shift();
  const version = parts.shift();
  if (!ALLOWED_PACKAGES.has(packageName) || !VERSION_RE.test(version || '') || !parts.length) return null;
  if (parts.some(part => part === '.' || part === '..')) return null;
  const filePath = parts.join('/');
  return `https://cdn.jsdelivr.net/npm/@ffmpeg/${packageName}@${version}/${filePath}`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/ffmpeg/')) {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method not allowed', { status: 405, headers: { 'Allow': 'GET, HEAD' } });
      }
      const upstreamURL = ffmpegUpstream(url.pathname);
      if (!upstreamURL) return new Response('Invalid FFmpeg asset path', { status: 404 });

      const cache = caches.default;
      const cacheKey = new Request(url.origin + url.pathname, { method: 'GET' });
      let response = await cache.match(cacheKey);
      if (!response) {
        try {
          const upstream = await fetch(upstreamURL, {
            method: 'GET',
            headers: { 'Accept': request.headers.get('Accept') || '*/*' },
            redirect: 'follow'
          });
          if (!upstream.ok) {
            return new Response(`FFmpeg asset fetch failed (${upstream.status})`, {
              status: upstream.status === 404 ? 404 : 502,
              headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
            });
          }
          const headers = new Headers(upstream.headers);
          headers.set('Cache-Control', 'public, max-age=31536000, immutable');
          headers.set('Cross-Origin-Resource-Policy', 'same-origin');
          headers.set('X-Content-Type-Options', 'nosniff');
          response = new Response(upstream.body, { status: 200, headers });
          ctx.waitUntil(cache.put(cacheKey, response.clone()));
        } catch (error) {
          return new Response('Unable to retrieve FFmpeg asset from package CDN. Please retry.', {
            status: 502, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
          });
        }
      }
      if (request.method === 'HEAD') return new Response(null, { status: response.status, headers: response.headers });
      return response;
    }

    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');
    headers.set('Cross-Origin-Embedder-Policy', 'credentialless');
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  }
};
