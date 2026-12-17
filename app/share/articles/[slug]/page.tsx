import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { InfoPage } from '@/components/info-page';
import { getShareArticle, shareArticles } from '@/lib/share-articles';
import styles from './page.module.css';
import { getArticleResources } from '@/lib/share-articles/resources';

export function generateStaticParams() {
  return shareArticles.map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const article = getShareArticle(params.slug);
  if (!article) return {};
  return { title: article.title, description: article.excerpt, alternates: { canonical: `/share/articles/${article.slug}` }, openGraph: { type: 'article', publishedTime: article.date || undefined } };
}

export default function ShareArticlePage({ params }: { params: { slug: string } }) {
  const article = getShareArticle(params.slug);
  if (!article) notFound();
  const resources = getArticleResources(article.slug);
  return <InfoPage title={article.title} intro={`小产品实验室公众号图文${article.date ? ` · ${article.date}` : ''}`} backHref="/share#wechat-articles" backLabel="返回好物分享">
    <div className={styles.article} dangerouslySetInnerHTML={{ __html: article.html }} />
    {resources.length > 0 && <section className="space-y-4 border-t border-slate-200 pt-6" aria-label="补充教程与资源">
      <h2>补充教程与资源</h2>
      {resources.map(resource => <div key={resource.slug} className="space-y-2">
        <h3>{resource.title}</h3>
        <p>{resource.description}</p>
        <a href={resource.href}>{resource.label} ↗</a>
      </div>)}
    </section>}
    {article.original && <p className="border-t border-slate-200 pt-5 text-sm"><a href={article.original} target="_blank" rel="noopener noreferrer">阅读公众号原文 ↗</a></p>}
  </InfoPage>;
}
