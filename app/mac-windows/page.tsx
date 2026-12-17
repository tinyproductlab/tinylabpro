import type { Metadata } from 'next';
import { InfoPage } from '@/components/info-page';
import { tools } from '@/lib/tool-catalog';
import { ResourceActions } from './resource-actions';

export const metadata: Metadata = {
  title: 'Mac 装 Windows 虚拟机下载与图文教程',
  description: 'VMware Fusion、Windows 11 Arm64 和 x64 下载入口，附 business 镜像磁力与电驴链接、校验值和一键复制。',
  alternates: { canonical: '/mac-windows' },
};

const businessImages = [
  {
    arch: 'Arm64', platform: 'Apple 芯片 Mac（M 系列）',
    file: 'zh-cn_windows_11_business_editions_version_26h2_updated_nov_2026_arm64_dvd_a4151416.iso',
    bytes: '9,046,644,736', size: '8.43 GiB',
    ed2k: '5BDA970B9C939F3B65DDF8E99AFE92D6', magnet: '22ad209951fab375a766d6aba5c517dabf77295a',
    md5: '61A35E331F18EEC1B2BA4BB3DD5C6E10',
    sha1: '4C079CD3B659810A40FB3FED28FC99C23045875C',
    sha256: 'BC080817FEBC3B842BD2C636FC2956DC5A632B5CE3FE9933742F766EA5A8B0A3',
  },
  {
    arch: 'x64', platform: 'Intel 芯片 Mac',
    file: 'zh-cn_windows_11_business_editions_version_26h2_updated_nov_2026_x64_dvd_946c126d.iso',
    bytes: '9,264,506,880', size: '8.63 GiB',
    ed2k: 'B216BAD4194015EAE4976D07349FE2B6', magnet: 'b73d139893f28f3b77b49b18c9218405030cba6f',
    md5: 'F3FE6E2A9318A678109B0181CB4B7632',
    sha1: 'B21C871F1E14715BE9DD7EC24E4EC4A9D4820922',
    sha256: 'E1E41CC17823F41B251BE5E0BB20E3BC787389FD7947FFE736E62F7EE76CBAF4',
  },
];
const card = 'min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7';
const games = tools.filter(tool => ['qigugu', 'numgugu', 'catbox'].includes(tool.slug));

export default function MacWindowsPage() {
  return <InfoPage title="Mac 装 Windows 虚拟机" intro="本期教程用到的软件、镜像入口和文件校验值，集中放在这里。先确认 Mac 芯片，再选择对应的 Windows 镜像。" backHref="/share" backLabel="返回好物分享">
    <section className={`${card} border-blue-200 bg-blue-50`}>
      <h2>直接下载 VMware Fusion 软件包</h2>
      <p>26H1u1 · 约 497.29 MiB。内含原版 DMG、小产品实验室公众号二维码、简短说明及安装文件校验值。</p>
      <ResourceActions label="下载 VMware Fusion（小产品实验室整理包）" value="/api/downloads/vmware-fusion" link />
      <ResourceActions label="整理包 ZIP 的 SHA256" value="751e922f10bec6e0461172b7d12942d8e753bd0fd1308f4b3cec1e6c5557ff69" />
    </section>
    <nav aria-label="本页导航" className="flex flex-wrap gap-x-5 gap-y-3 text-base">
      <a href="#fusion">VMware Fusion</a><a href="#windows">微软镜像</a><a href="#business">business 镜像</a><a href="#games">小游戏</a>
    </nav>
    <section className={card}>
      <h2>先选对架构</h2>
      <p>点 Mac 左上角苹果菜单，打开「关于本机」。显示 Apple M 系列芯片，选 Arm64；显示 Intel 处理器，选 x64。</p>
      <ResourceActions label="下载图文教程" value="/downloads/mac-windows-tutorial-v13.docx" link />
    </section>
    <section id="fusion" className={`${card} scroll-mt-6`}>
      <h2>VMware Fusion 虚拟机软件</h2>
      <p>版本 26H1u1（Build 25689522），Intel 和 Apple 芯片共用 universal 安装包。</p>
      <ResourceActions label="Broadcom 官方下载入口" value="https://support.broadcom.com" link />
      <p>注册并登录后，把部门切到 VMware Cloud Foundation，进入 My Downloads，在 Free Software Downloads 中找到 VMware Fusion。</p>
      <p className="break-all text-sm">文件 VMware-Fusion-26H1u1-25689522_universal.dmg<br />大小 521,403,629 字节，约 497.25 MiB。</p>
      <ResourceActions label="Fusion 安装包 SHA256" value="df1911f8de651818a43c20ca1054403da7e39534f15a2e0e0f9d41ffcf728ab8" />
    </section>
    <section id="windows" className={`${card} scroll-mt-6`}>
      <h2>Windows 11 微软官方下载</h2>
      <ResourceActions label="Windows 11 x64 下载与总入口" value="https://www.microsoft.com/zh-cn/software-download/windows11" link />
      <ResourceActions label="Windows 11 Arm64 下载（M 芯片）" value="https://www.microsoft.com/zh-cn/software-download/windows11arm64" link />
      <p>选择多版本 ISO，语言选择简体中文。总入口也可以通过「在此处」进入 Arm 下载页。微软生成的实际下载链接有有效期，过期后回官方页面重新生成。</p>
      <p className="break-all text-sm">本期实测 consumer 版 Arm64 文件为 Windows11_Client_arm64_zh-cn_26300_9457.iso，大小 8,852,006,912 字节。下方校验值对应这份文件。</p>
      <ResourceActions label="本期 consumer Arm64 简体中文 SHA256" value="CD573DF724862300895D0F5D0836E663756D22CC4E964C752EFDC05B4FC09E8B" />
    </section>
    <section id="business" className="scroll-mt-6 space-y-5">
      <h2>Windows 11 business 版镜像</h2>
      <p>以下为本期提供的 itellyou 条目，发布日期为 2026 年 11 月 17 日，版本为 26H2（updated Nov 2026）。镜像条目和校验值按提供资料整理。</p>
      <ResourceActions label="查看 itellyou 数据来源" value="https://next.itellyou.cn" link />
      <p className="text-sm">磁力和电驴链接需要支持对应协议的下载工具。浏览器没有响应时，可复制链接到下载工具中创建任务。</p>
      {businessImages.map(image => <article key={image.arch} className={card}>
        <h3>{image.arch} · {image.platform}</h3>
        <p>Windows 11 (business editions), version 26H2 (updated Nov 2026) ({image.arch}) - DVD (Chinese-Simplified)</p>
        <p className="break-all text-sm">{image.file}</p>
        <p className="text-sm">{image.bytes} 字节，约 {image.size}</p>
        <ResourceActions label={`打开 ${image.arch} 电驴链接`} value={`ed2k://|file|${image.file}|${image.bytes.replaceAll(',', '')}|${image.ed2k}|/`} link />
        <ResourceActions label={`打开 ${image.arch} 磁力链接`} value={`magnet:?xt=urn:btih:${image.magnet}&dn=${image.file}&xl=${image.bytes.replaceAll(',', '')}`} link />
        <ResourceActions label={`${image.arch} MD5`} value={image.md5} />
        <ResourceActions label={`${image.arch} SHA1`} value={image.sha1} />
        <ResourceActions label={`${image.arch} SHA256`} value={image.sha256} />
      </article>)}
    </section>
    <section id="games" className="scroll-mt-6">
      <h2>小产品实验室的小游戏</h2>
      <p>安装等待时，也可以打开玩一会儿。</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {games.map(game => <a key={game.slug} href={game.href} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 !text-inherit !no-underline hover:border-blue-400">
          <img src={game.logo} alt="" width={56} height={56} className="mb-3 size-14 rounded-xl object-cover" />
          <h3>{game.title}</h3><p className="text-sm">{game.description}</p>
        </a>)}
      </div>
    </section>
  </InfoPage>;
}
