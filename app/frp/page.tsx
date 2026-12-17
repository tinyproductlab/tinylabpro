import type { Metadata } from 'next';
import { InfoPage } from '@/components/info-page';
import { ResourceActions } from '@/app/mac-windows/resource-actions';
import article from './article.json';
import software from './software.json';
import { tools } from '@/lib/tool-catalog';
import { ConfigBuilder } from './config-builder';
import { QuickInstall } from './quick-install';
export const metadata: Metadata = { title: 'frp 与 Cloudflare 内网穿透教程和软件下载', description: '有服务器用 frp，没有服务器用 cloudflared。Windows、Mac 完整操作、域名 HTTPS、自动续期、开机自启、一键部署、截图与软件下载。', alternates: { canonical: '/frp' } };
type Block = { type: string; text: string; src?: string; href?: string; boxes?: number[][]; command?: boolean; level?: number };
const blocks = article as Block[];
const games = tools.filter(tool => ['qigugu', 'numgugu', 'catbox'].includes(tool.slug));
const anchorFor = (text: string) => text === '方案一 有服务器用 frp' ? 'server' : text === '方案二 没有服务器用 Cloudflare' ? 'cf' : text === '用域名升级 HTTPS 的配置步骤' ? 'https' : text === 'frp 常驻运行和开机自启' ? 'autostart' : text === 'Cloudflare 固定域名 无需自己的云服务器' ? 'cf-fixed' : text === '两种方案的优缺点' ? 'compare' : text.startsWith('排错 ') ? 'troubleshoot' : undefined;
const card = 'rounded-2xl border border-slate-200 bg-white p-5 sm:p-6';
const platform = (name: string) => name.includes('windows') ? 'Windows 64 位' : name.includes('darwin_arm64') || name.includes('darwin-arm64') ? 'Mac M 系列芯片' : name.includes('darwin') ? 'Mac Intel 芯片' : name.includes('arm64') ? 'Linux ARM64' : 'Linux x86_64';
export default function FrpPage() {
 return <InfoPage title="把本地网页分享给外网访问" intro="从本地测试页开始，按步骤完成内网穿透。HTTPS、固定域名、自动续期、开机自启和一键部署都在本页，命令可以直接复制。" backHref="/share" backLabel="返回好物分享" sidebar={<nav aria-label="本页目录" className={`${card} space-y-3 text-sm`}><strong className="text-base">本页目录</strong><a className="block" href="#start">先选路线</a><a className="block" href="#downloads">软件与官方下载</a><a className="block" href="#config-builder">填写参数生成配置</a><a className="block" href="#tutorial">从本地测试页开始</a><a className="block" href="#server">有服务器 frp</a><a className="block" href="#https">frp 域名与 HTTPS</a><a className="block" href="#autostart">frp 开机自启</a><a className="block" href="#cf">CF 免账号临时隧道</a><a className="block" href="#cf-fixed">CF 固定域名</a><a className="block" href="#oneclick">一键部署与双击启动包</a><a className="block" href="#troubleshoot">常见问题排查</a><a className="block" href="#compare">两种方案优缺点</a><a className="block" href="#games">小游戏</a></nav>}>
 <section id="start" className="scroll-mt-6 space-y-4"><h2 className="text-2xl font-bold">先选一条路线 不要三套一起装</h2><div className="grid gap-4 sm:grid-cols-3"><a href="#cf" className={`${card} !no-underline`}><h3 className="text-lg font-bold">没有服务器</h3><p className="text-base">先启动本地网页，安装 cloudflared，一条命令生成临时 HTTPS 地址。无需账号和域名。</p></a><a href="#server" className={`${card} !no-underline`}><h3 className="text-lg font-bold">已有云服务器</h3><p className="text-base">从 frp 手工基础测试开始，再按需加域名 HTTPS 和开机自启。</p></a><a href="#oneclick" className={`${card} !no-underline`}><h3 className="text-lg font-bold">全新 Ubuntu 服务器</h3><p className="text-base">下载一键部署包，按提示完成 frp、IP HTTPS、服务自启和续期。</p></a></div><p>如果你只想临时给朋友看一个网页，直接选第一条。两种方案都需要本地电脑或内网设备保持开机，网页服务保持运行。</p></section>
 <section id="downloads" className="scroll-mt-6 space-y-5">
 <h2 className="text-2xl font-bold">软件与官方下载</h2><p>2026 年 11 月 23 日整理。frp 使用 0.72.0，cloudflared 使用 2026.11.1，与本期截图对应。先按系统和 CPU 架构选择；下面不是自动推荐的最新版。</p>
 <p>本站下载由 Cloudflare R2 对象存储提供。整理包包含官方原文件、许可文件、公众号二维码和使用说明，原程序未修改。包内还可能是 ZIP 或 tar.gz，需要继续解压。官方直链保留，支持一键复制。</p>
 <ResourceActions label="frp 官方版本发布页" value="https://github.com/fatedier/frp/releases/tag/v0.72.0" link />
 <ResourceActions label="cloudflared 官方版本发布页" value="https://github.com/cloudflare/cloudflared/releases/tag/2026.11.1" link />
 <details className={card}><summary className="cursor-pointer py-2 text-lg font-bold">展开全部 9 个系统版本和下载链接</summary><div className="mt-4 grid gap-4">{software.map(s => <article key={s.name} className={card}><h3 className="text-xl font-bold">{s.project} {s.version} · {platform(s.name)}</h3><p className="break-all text-sm">官方原文件：{s.name}<br />本站整理包约 {(s.packageBytes / 1024 ** 2).toFixed(1)} MiB</p><ResourceActions label="下载本站整理包" value={`/api/downloads/frp/${s.packageName}`} link /><ResourceActions label="官方原始下载链接" value={s.original} link /><details><summary className="cursor-pointer py-2 font-semibold">查看 SHA256 校验值</summary><ResourceActions label="官方原文件 SHA256" value={s.sha256} /><ResourceActions label="本站整理包 SHA256" value={s.packageSHA256} /></details></article>)}</div></details>
 </section>
 <ConfigBuilder />
 <section id="tutorial" className="scroll-mt-6 space-y-6"><h2 className="text-2xl font-bold">完整图文操作步骤</h2><p>命令与配置以可复制文字提供，操作截图辅助说明。本文用示例公网 IP 和 Token，实际操作时替换成自己的值。</p>
 {blocks.map((b,i) => {
 if (b.type === 'heading') { const Tag = b.level === 1 ? 'h3' : b.level === 3 ? 'h5' : 'h4'; return <Tag key={i} id={anchorFor(b.text)} className="scroll-mt-6 pt-4 text-xl font-bold">{b.text}</Tag>; }
 if (b.type === 'link') return <ResourceActions key={i} label={b.text} value={b.href!} link />;
 if (b.type === 'code') return <div key={i} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4"><ResourceActions label="命令或配置" value={b.text} /></div>;
 if (b.type === 'image') return <figure key={i} className="!my-6 min-w-0"><div className="relative"><a href={b.src} target="_blank" rel="noreferrer" aria-label="打开原图"><img src={b.src} alt={b.text} loading="lazy" className="h-auto w-full rounded-lg border border-slate-200" /></a>{b.boxes?.map(([x,y,w,h],j) => <span key={j} aria-hidden="true" className="pointer-events-none absolute border-2 border-red-600" style={{left:`${x}%`,top:`${y}%`,width:`${w}%`,height:`${h}%`}} />)}</div>{b.command ? <details><summary className="cursor-pointer py-2 text-sm font-semibold">复制此处命令或配置</summary><ResourceActions label="命令或配置" value={b.text} /></details> : <figcaption className="mt-2 text-sm text-slate-600">{b.text}</figcaption>}</figure>;
 return <p key={i}>{b.text.replace('第一页','上方').replace('上一页','上方').replace('下一页','下方')}</p>;
 })}</section>
 <QuickInstall />
 <section id="games" className="scroll-mt-6"><h2 className="text-2xl font-bold">小产品实验室小游戏</h2><p>配置间隙，来玩几局轻松的益智小游戏。</p><div className="mt-5 grid gap-4 sm:grid-cols-3">{games.map(game => <a key={game.slug} href={game.href} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 !text-inherit !no-underline hover:border-blue-400"><img src={game.logo} alt="" width={56} height={56} className="size-14 rounded-xl" /><h3 className="mt-3 font-bold">{game.title}</h3><p className="text-sm">{game.description}</p></a>)}</div></section>
 <section className={`${card} !bg-blue-50`}><div className="flex flex-col items-start gap-5 sm:flex-row"><img src="/assets/brand/official-account-qr.jpg" alt="小产品实验室微信公众号二维码" width={160} height={160} className="size-40 rounded-xl" /><div><h2 className="text-xl font-bold">小产品实验室</h2><p>分享实用软件、在线工具与上手教程。</p><p className="text-sm">本页操作步骤和下载包可直接使用；关注公众号查看后续分享。</p><a href="/share">浏览更多好物分享</a></div></div></section>
 </InfoPage>;
}
