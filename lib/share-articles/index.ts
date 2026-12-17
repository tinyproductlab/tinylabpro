import articles from './articles.json';

export const shareArticles = articles;
export const getShareArticle = (slug: string) => shareArticles.find(article => article.slug === slug);
