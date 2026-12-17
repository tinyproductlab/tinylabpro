import { tools } from '@/lib/tool-catalog';
import { blogPosts } from '@/lib/blog-posts';
import { shareArticles } from '@/lib/share-articles';

const toolUrls = tools.map(({ slug }) => `  <url><loc>https://tinylabpro.com/tools/${slug}</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`).join('\n');
const blogUrls = blogPosts.map(({ slug, publishedAt }) => `  <url><loc>https://tinylabpro.com/blog/${slug}</loc><lastmod>${publishedAt}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`).join('\n');
const shareArticleUrls = shareArticles.map(({ slug, date }) => `  <url><loc>https://tinylabpro.com/share/articles/${slug}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}<changefreq>monthly</changefreq><priority>0.6</priority></url>`).join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://tinylabpro.com/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://tinylabpro.com/en</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url><loc>https://tinylabpro.com/about</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>
  <url><loc>https://tinylabpro.com/notes</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://tinylabpro.com/blog</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://tinylabpro.com/messages</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>
  <url><loc>https://tinylabpro.com/roogoo</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
  <url><loc>https://tinylabpro.com/gpt-half-price</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
  <url><loc>https://tinylabpro.com/google-ai-pro</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
  <url><loc>https://tinylabpro.com/macutil</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
  <url><loc>https://tinylabpro.com/share</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>
  <url><loc>https://tinylabpro.com/subs</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://tinylabpro.com/rustdesk</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://tinylabpro.com/xray</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://tinylabpro.com/gemini</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
  <url><loc>https://tinylabpro.com/contact</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
  <url><loc>https://tinylabpro.com/privacy</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
  <url><loc>https://tinylabpro.com/terms</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
  <url><loc>https://tinylabpro.com/disclaimer</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
  <url><loc>https://tinylabpro.com/modalh100</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://tinylabpro.com/frp</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
${toolUrls}
${blogUrls}
${shareArticleUrls}
</urlset>`;

export function GET() {
  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
