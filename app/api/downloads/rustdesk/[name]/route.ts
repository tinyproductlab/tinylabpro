import { env } from 'cloudflare:workers';
import files from '@/app/rustdesk/downloads.json';

async function download(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const file = files.find((asset) => asset.name === name);
  if (!file) return new Response('文件不存在', { status: 404 });

  const { DOWNLOADS } = env as unknown as { DOWNLOADS: R2Bucket };
  const object = request.method === 'HEAD'
    ? await DOWNLOADS.head(file.objectKey)
    : await DOWNLOADS.get(file.objectKey);
  if (!object) return new Response('文件不存在', { status: 404 });

  return new Response('body' in object ? object.body : null, {
    headers: {
      'Content-Type': name.endsWith('.zip') ? 'application/zip' : 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${name}"`,
      'Content-Length': String(object.size),
      ETag: object.httpEtag,
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export const GET = download;
export const HEAD = download;
