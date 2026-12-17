'use client';

import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import styles from './page.module.css';

type Entry = { slug: string; title: string; date: string; excerpt: string; cover?: string; searchText: string };

const normalize = (value: string) => value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();

function matches(text: string, query: string) {
  if (text.includes(query)) return true;
  let position = 0;
  for (const char of query) {
    if (char === ' ') continue;
    position = text.indexOf(char, position);
    if (position < 0) return false;
    position++;
  }
  return true;
}

export function ArticleDirectory({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState('');
  const indexed = useMemo(() => entries.map(entry => ({ ...entry, searchText: normalize(entry.searchText) })), [entries]);
  const results = useMemo(() => {
    const terms = normalize(query).split(' ').filter(Boolean);
    return indexed.filter(entry => terms.every(term => matches(entry.searchText, term)));
  }, [indexed, query]);

  return <div className={styles.directoryLayout}>
    <aside className={styles.directory} aria-label="文章目录">
      <h3>文章目录</h3>
      <p className={styles.directoryHint}>选择标题直接阅读</p>
      <nav className={styles.directoryLinks}>
        {results.map(article => <a key={article.slug} href={`/share/articles/${article.slug}`}>{article.title}</a>)}
        {!results.length && <p className={styles.directoryHint}>暂无匹配文章</p>}
      </nav>
    </aside>
    <div className={styles.archiveResults}>
      <label className={styles.searchLabel} htmlFor="article-search">搜索文章</label>
      <div className={styles.searchBox}>
        <Search size={19} aria-hidden="true" />
        <input id="article-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="搜索标题、正文或关键词" />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="清空搜索"><X size={18} /></button>}
      </div>
      <p className={styles.resultCount} role="status">找到 {results.length} 篇文章</p>
      <div className={styles.resultList}>
        {results.map(article => <a key={article.slug} href={`/share/articles/${article.slug}`} className={styles.resultCard}>
          {article.cover && <img src={article.cover} alt="" loading="lazy" />}
          <div><span className={styles.category}>{article.date || '公众号修订版'} · 图文</span><h3>{article.title}</h3><p>{article.excerpt}</p></div>
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>)}
        {!results.length && <p className={styles.emptyResults}>没有找到相关文章，请换个关键词试试。</p>}
      </div>
    </div>
  </div>;
}
