import { env } from 'cloudflare:workers';

const key = 'software/virtualbuddy/VirtualBuddy-2.2.1-TinyProductLab.zip';

async function download(request: Request) {
  const bucket = (env as unknown as { DOWNLOADS: R2Bucket }).DOWNLOADS;
  const object = request.method === 'HEAD'
    ? await bucket.head(key)
    : await bucket.get(key, { range: request.headers });
  if (!object) return new Response('文件不存在', { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('Content-Type', 'application/zip');
  headers.set('Content-Disposition', `attachment; filename="VirtualBuddy-2.2.1-TinyProductLab.zip"; filename*=UTF-8''${encodeURIComponent('VirtualBuddy-2.2.1-小产品实验室.zip')}`);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=3600');
  let status = 200;
  let length = object.size;
  if ('body' in object && object.range) {
    const range = object.range;
    const offset = typeof range.suffix === 'number' ? Math.max(0, object.size - range.suffix) : range.offset ?? 0;
    length = typeof range.suffix === 'number' ? Math.min(range.suffix, object.size) : Math.min(range.length ?? object.size - offset, object.size - offset);
    headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${object.size}`);
    status = 206;
  }
  headers.set('Content-Length', String(length));
  return new Response('body' in object ? object.body : null, { status, headers });
}

export const GET = download;
export const HEAD = download;
