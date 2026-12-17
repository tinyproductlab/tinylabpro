import type { Metadata } from 'next';
import { Fragment } from 'react';
import { InfoPage } from '@/components/info-page';
import { CopyName } from '@/app/LXI/copy-name';
import { tools } from '@/lib/tool-catalog';
import article from './article.json';

export const metadata: Metadata = {
  title: article.title,
  description: 'Azure 学生版和普通版注册图文实操，创建 Windows、Linux 虚拟机，绑定公网 IP、连接远程桌面和 SSH，以及删除资源的步骤。',
  alternates: { canonical: '/azure-free' },
};

const sections = article.blocks.filter(block => block.type === 'heading');
const games = tools.filter(tool => ['qigugu', 'numgugu', 'catbox'].includes(tool.slug));
const linkPattern = /(https?:\/\/[^\s]+|support\.broadcom\.com|renguanwang\.com|tinyplab\.com|面向学生的 Azure 页面|Azure 官网)/g;
const namedLinks: Record<string, string> = {
  '面向学生的 Azure 页面': 'https://azure.microsoft.com/zh-cn/free/students/',
  'Azure 官网': 'https://azure.microsoft.com/zh-cn/free/',
};
function LinkedText({ text }: { text: string }) {
  return <>{text.split(linkPattern).map((part, index) => {
    const href = namedLinks[part] || (/^(https?:\/\/|(?:support\.broadcom|renguanwang|tinyplab)\.com)/.test(part) ? (part.startsWith('http') ? part : `https://${part}`) : null);
    return href ? <a key={index} href={href}>{part}</a> : <Fragment key={index}>{part}</Fragment>;
  })}</>;
}

export default function AzureFreePage() {
  return <InfoPage title={article.title} intro={article.intro} backHref="/share" backLabel="返回好物分享">
    <div className="flex flex-wrap gap-3">
      <a href="/downloads/azure-free-tutorial.docx" download className="inline-block rounded-xl bg-blue-600 px-5 py-3 font-semibold !text-white !no-underline hover:bg-blue-700">下载图文教程</a>
      <a href="/azure-vless" className="inline-block rounded-xl border border-slate-300 px-5 py-3 font-semibold !no-underline">后续部署实操</a>
    </div>
    <nav aria-label="文章目录" className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="!mt-0">文章目录</h2>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">{sections.map(section => <a key={section.id} href={`#${section.id}`}>{section.text}</a>)}</div>
    </nav>
    <div className="min-w-0 space-y-6">
      {article.blocks.map((block, index) => {
        if (block.type === 'heading') return <h2 key={index} id={block.id || undefined} className="scroll-mt-6 !mt-12">{block.text}</h2>;
        if (block.type === 'image') return <figure key={index} className="my-6">
          <a href={block.src} target="_blank" rel="noopener noreferrer" aria-label={`查看原图 ${block.alt}`}>
            <img src={block.src} alt={block.alt} width={block.width} height={block.height} loading="lazy" className="mx-auto h-auto max-h-[840px] max-w-full rounded-xl border border-slate-200 object-contain" />
          </a>
        </figure>;
        if (/^(chmod 600|ssh -i)/.test(block.text || '')) return <div key={index} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3"><CopyName name={block.text || ''} label="复制 SSH 命令" /></div>
          <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm leading-7 text-slate-100"><code>{block.text}</code></pre>
        </div>;
        return <p key={index}><LinkedText text={block.text || ''} /></p>;
      })}
    </div>
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2>小产品实验室</h2>
      <p>关注公众号，查看产品更新与使用分享。</p>
      <img src="/assets/brand/official-account-qr.jpg" alt="小产品实验室公众号二维码" width={160} height={160} loading="lazy" className="mt-4 size-40 rounded-xl" />
    </section>
    <section>
      <h2>小产品实验室小游戏</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">{games.map(game => <a key={game.slug} href={game.href} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 !text-inherit !no-underline hover:border-blue-400">
        <img src={game.logo} alt="" width={56} height={56} loading="lazy" className="size-14 rounded-xl" /><h3>{game.title}</h3><p className="text-sm">{game.description}</p>
      </a>)}</div>
    </section>
  </InfoPage>;
}
