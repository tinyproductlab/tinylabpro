import { shareArticles } from './index';

function plainText(html: string) {
  return html.replace(/<[^>]*>/g, ' ')
    .replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39);/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

export const articleSearchEntries = shareArticles.map(({ slug, title, date, excerpt, html, cover }) => ({
  slug, title, date, excerpt, cover,
  searchText: `${title} ${excerpt} ${plainText(html)}`,
}));
