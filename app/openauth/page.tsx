import type { Metadata } from 'next';
import { InfoPage } from '@/components/info-page';
import article from './article.json';

const title = '0 成本搭建一个账号系统';
const description = '用 Cloudflare Worker、D1 和发件邮箱搭建账号系统。提供后台直接部署包和 GitHub 源码包。';
export const metadata: Metadata = { title, description, alternates: { canonical: '/openauth' } };

const downloads = [
  { name: 'OpenAuth-Cloudflare.zip', label: 'Cloudflare 后台直接部署包' },
  { name: 'OpenAuth-GitHub.zip', label: 'GitHub 部署源码包' },
];

export default function OpenAuthPage() {
  return (
    <InfoPage title={title} intro={description} backHref="/share" backLabel="返回好物分享">
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2>部署包下载</h2>
        {downloads.map(({ name, label }) => (
          <div key={name}>
            <h3>{label}</h3>
            <div className="flex flex-wrap gap-4">
              <a href={`/api/downloads/openauth/${name}`}>本站下载</a>
              <a href={`https://raw.githubusercontent.com/tinyproductlab/openauth-center/main/tutorial/downloads/${name}`}>GitHub 下载</a>
            </div>
          </div>
        ))}
      </section>
      {article.map((block, index) => {
        if (block.type === 'heading') return <h2 key={index}>{block.text}</h2>;
        if (block.type === 'subheading') return <h3 key={index}>{block.text}</h3>;
        if (block.type === 'image') {
          return (
            <figure key={index}>
              {block.text && <figcaption>{block.text}</figcaption>}
              <a href={block.src} target="_blank" rel="noreferrer">
                <img src={block.src} alt={block.text} loading="lazy" className="h-auto w-full rounded-lg border border-slate-200" />
              </a>
            </figure>
          );
        }
        return <p key={index}>{block.text}</p>;
      })}
    </InfoPage>
  );
}
