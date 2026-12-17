import { env } from 'cloudflare:workers';

const files = new Set(['OpenAuth-Cloudflare.zip', 'OpenAuth-GitHub.zip']);

async function download(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!files.has(name)) return new Response('文件不存在', { status: 404 });

  const { DOWNLOADS } = env as unknown as { DOWNLOADS: R2Bucket };
  const object = request.method === 'HEAD'
    ? await DOWNLOADS.head(`openauth/${name}`)
    : await DOWNLOADS.get(`openauth/${name}`);
  if (!object) return new Response('文件不存在', { status: 404 });

  return new Response('body' in object ? object.body : null, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${name}"`,
      'Content-Length': String(object.size),
      'ETag': object.httpEtag,
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export const GET = download;
export const HEAD = download;
