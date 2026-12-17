import type { Metadata } from 'next';
import { InfoPage } from '@/components/info-page';
import { ResourceActions } from '@/app/mac-windows/resource-actions';
import { tools } from '@/lib/tool-catalog';
import firmwares from './firmwares.json';
import software from './software.json';

export const metadata: Metadata = {
  title: 'Mac 上装 macOS 虚拟机：VirtualBuddy 与苹果镜像下载',
  description: 'VirtualBuddy 2.2.1 官方下载与原版软件整理包，macOS IPSW 苹果服务器镜像链接一键复制。具体安装步骤请关注小产品实验室公众号。',
  alternates: { canonical: '/macvirtual' },
};
const official = 'https://github.com/insidegui/VirtualBuddy/releases/tag/2.2.1';
const dmg = 'https://github.com/insidegui/VirtualBuddy/releases/download/2.2.1/VirtualBuddy_v2.2.1-430.dmg';
const card = 'min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6';
const games = tools.filter(tool => ['qigugu', 'numgugu', 'catbox'].includes(tool.slug));
const gib = (bytes: number) => (bytes / 1024 ** 3).toFixed(2);
export default function MacVirtualPage() {
  return <InfoPage title="Mac 上装 macOS 虚拟机" intro="用 VirtualBuddy 在 Apple 芯片 Mac 上再装一台 macOS。这里整理软件下载与苹果镜像链接，具体安装步骤请关注公众号查看。" backHref="/share" backLabel="返回好物分享">
    <section className={`${card} !border-blue-200 !bg-blue-50`}>
      <p className="!mt-0 text-sm font-semibold text-blue-700">小产品实验室 · 2026 年 11 月 22 日整理</p>
      <h2>直接下载本期 VirtualBuddy 整理包</h2>
      <p>VirtualBuddy 2.2.1（Build 430），ZIP 约 {(software.zipBytes / 1024 ** 2).toFixed(2)} MiB。内含官方原版 DMG、使用说明、苹果镜像链接、许可原文与公众号二维码。程序文件未修改。</p>
      <ResourceActions label="下载 VirtualBuddy（小产品实验室整理包）" value="/api/downloads/virtualbuddy" link />
      <ResourceActions label="整理包 ZIP 的 SHA256" value={software.zipSHA256} />
      <p className="text-sm">整理包由本站提供下载；系统镜像仍从苹果服务器下载，不包含在软件包中。</p>
    </section>
    <nav aria-label="本页导航" className="flex flex-wrap gap-x-5 gap-y-3 text-base">
      <a href="#software">软件下载与要求</a><a href="#images">苹果镜像下载</a><a href="#guide">关注公众号看步骤</a><a href="#games">小游戏</a>
    </nav>
    <section id="software" className={`${card} scroll-mt-8`}>
      <h2>VirtualBuddy 官方下载</h2>
      <p>本期教程使用 2.2.1，而非测试版。官方说明要求 Apple Silicon（M 系列）Mac，主机 macOS 13 或更新；Intel Mac 不适用。较新的客体系统还需满足相应的主机与设备支持要求，以软件提示和官方说明为准。</p>
      <ResourceActions label="VirtualBuddy 官方发布页（本期 2.2.1）" value={official} link />
      <ResourceActions label="官方原版 DMG 直接下载" value={dmg} link />
      <ResourceActions label="查看官方全部版本" value="https://github.com/insidegui/VirtualBuddy/releases" link />
      <ResourceActions label="官方项目与系统要求" value="https://github.com/insidegui/VirtualBuddy" link />
      <p className="text-sm break-all">文件：VirtualBuddy_v2.2.1-430.dmg · {software.dmgBytes.toLocaleString('en-US')} 字节，约 {(software.dmgBytes / 1024 ** 2).toFixed(2)} MiB。本站下载后核对了 GitHub 官方资产 SHA256，并通过 DMG 完整性检查。</p>
      <ResourceActions label="官方 DMG 的 SHA256" value={software.dmgSHA256} />
    </section>
    <section id="images" className="scroll-mt-8 space-y-5">
      <h2>macOS 苹果镜像下载链接</h2>
      <p>VirtualBuddy 创建虚拟机时，可以直接从内置列表下载，也可以在 Local File 选择提前下载的 <strong>.ipsw</strong>。这里整理的是 Apple Silicon Mac 恢复镜像，不是 Windows ISO，也不是给 Intel Mac 使用的安装包。</p>
      <p>下方下载链接均指向苹果 CDN。2026 年 11 月 22 日已检查链接响应与文件大小；版本及校验值参考 IPSW.me 索引，本次没有下载这些大型镜像或重新计算其校验值。其他版本作为可选条目展示，不表示它们是各系列最新版。能否安装还取决于主机系统、硬件及 VirtualBuddy 的兼容性检查。</p>
      <ResourceActions label="浏览 macOS IPSW 镜像索引（第三方）" value="https://ipsw.me/product/Mac" link />
      {firmwares.map((image, index) => <article key={image.version} className={`${card} ${index === 0 ? '!border-blue-200' : ''}`}>
        <p className="!mt-0 text-sm font-semibold text-blue-700">{index === 0 ? '本期教程使用的版本' : '其他可选镜像'}</p>
        <h3 className="mt-2 text-xl font-bold">macOS {image.version} · {image.buildid}</h3>
        <p className="text-sm break-all">{image.url.split('/').pop()}<br />{image.filesize.toLocaleString('en-US')} 字节 · {gib(image.filesize)} GiB（{(image.filesize / 1e9).toFixed(2)} GB）</p>
        <ResourceActions label={`下载 macOS ${image.version} IPSW（苹果服务器）`} value={image.url} link />
        <ResourceActions label={`macOS ${image.version} SHA256（索引提供）`} value={image.sha256sum} />
      </article>)}
      <p className="text-sm">下载完成后可在 Mac 终端运行 shasum -a 256 文件路径，与对应条目核对。若直链失效，回镜像索引或 VirtualBuddy 内置列表重新选择。</p>
    </section>
    <section id="guide" className={`${card} scroll-mt-8 !border-blue-200 !bg-blue-50`}>
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        <img src="/assets/brand/official-account-qr.jpg" alt="小产品实验室微信公众号二维码" width={180} height={180} className="size-44 shrink-0 rounded-xl bg-white" />
        <div>
          <h2 className="!mt-0">具体步骤，关注公众号查看</h2>
          <p>微信扫描二维码，关注「小产品实验室」，查看 Mac 上安装 macOS 虚拟机的图文教程。</p>
          <p className="text-sm">本页提供软件下载、苹果镜像链接与一键复制，方便按教程准备所需文件。</p>
        </div>
      </div>
    </section>
    <section id="games" className="scroll-mt-8">
      <h2>小产品实验室小游戏</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">{games.map(game => <a key={game.slug} href={game.href} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 !text-inherit !no-underline"><img src={game.logo} alt="" width={56} height={56} className="size-14 rounded-xl" /><h3 className="mt-3 font-bold">{game.title}</h3><p className="text-sm">{game.description}</p></a>)}</div>
    </section>
  </InfoPage>;
}
