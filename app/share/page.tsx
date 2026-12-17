import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { InfoPage } from '@/components/info-page';
import { tools } from '@/lib/tool-catalog';
import { shareItems } from '@/lib/share-catalog';
import { shareArticles } from '@/lib/share-articles';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: '好物分享',
  description: '小产品实验室的好物分享：收藏实用服务、教程资源和邀请入口，包含 Mac 装 Windows 虚拟机下载资源、小游戏、Freebuff 本地网页工作台、GPT Plus 半价资格号费用说明、Mac 多开助手、Google AI Pro 插件拆解、MacUtil 汉化插件、Google / Gemini 与 Roogoo，持续更新。',
  alternates: { canonical: '/share' },
};

export default function SharePage() {
  return <InfoPage className={styles.page} title="好物分享" intro="把值得收藏的服务、教程和邀请入口放在一起，持续更新。">
    <p><a href="#wechat-articles" className="text-sm font-semibold text-[#2954e8]">查看公众号图文归档 ↓</a></p>
    <section aria-label="分享列表">
      <div className={styles.heading}><span>精选分享</span><span>{shareItems.length} 个分享</span></div>
      <div className={styles.grid}>
        {shareItems.map(item => <a key={item.slug} href={item.href} className={styles.card}>
          <div className={styles.cardTop}>
            <span className={`${styles.mark} ${styles[item.tone]}`} aria-hidden="true">{item.mark}</span>
            <span className={styles.category}>{item.category}</span>
          </div>
          <h2>{item.title}</h2>
          <p>{item.description}</p>
          <span className={styles.open}>查看分享 <ArrowUpRight size={16} aria-hidden="true" /></span>
        </a>)}
      </div>
    </section>
    <section id="wechat-articles" aria-labelledby="wechat-articles-title">
      <div className={styles.heading}><div><h2 id="wechat-articles-title" className="text-2xl font-bold text-slate-950">公众号图文归档</h2><p className="mt-2 text-sm">小产品实验室的实测记录与教程，按日期整理。</p></div><span>{shareArticles.length} 篇文章</span></div>
      <div className={styles.grid}>
        {shareArticles.map(article => <a key={article.slug} href={`/share/articles/${article.slug}`} className={styles.card}>
          {article.cover && <img src={article.cover} alt="" loading="lazy" className={styles.cover} />}
          <div className={styles.cardTop}><span className={styles.category}>{article.date || '公众号修订版'} · 图文</span></div>
          <h3>{article.title}</h3><p>{article.excerpt}</p><span className={styles.open}>阅读图文 <ArrowUpRight size={16} aria-hidden="true" /></span>
        </a>)}
      </div>
    </section>
    <section aria-label="小产品实验室小游戏">
      <h2 className="mb-5 text-2xl font-bold">小产品实验室小游戏</h2>
      <div className={styles.grid}>
        {tools.filter(tool => ['qigugu', 'numgugu', 'catbox'].includes(tool.slug)).map(game => <a key={game.slug} href={game.href} className={styles.card}>
          <img src={game.logo} alt="" width={56} height={56} className="mb-5 size-14 rounded-xl object-cover" />
          <h3 className="text-xl font-bold">{game.title}</h3><p>{game.description}</p>
          <span className={styles.open}>打开游戏</span>
        </a>)}
      </div>
    </section>
    <p className={styles.note}>部分分享包含邀请链接。具体优惠、资格要求及服务规则，请以对应平台的实时说明为准。</p>
  </InfoPage>;
}
