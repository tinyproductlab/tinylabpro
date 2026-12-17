import type { Metadata } from 'next';
import { InfoPage } from '@/components/info-page';
import { tools } from '@/lib/tool-catalog';

const games = tools.filter(tool => ['qigugu', 'numgugu', 'catbox'].includes(tool.slug));

export const metadata: Metadata = {
  title: 'Freebuff 本地网页工作台下载与教程',
  description: '下载 Freebuff 本地网页工作台。查看 macOS 和 Windows 安装命令、网页登录、模型切换和手机访问步骤。',
  alternates: { canonical: '/freebuff' },
};

const commands = [
  {
    title: 'macOS · 终端',
    install: 'node -v\nnpm install -g freebuff\nfreebuff login',
    start: 'sh ./start.sh',
  },
  {
    title: 'Windows 10 / 11 · PowerShell',
    install: 'node -v\nnpm.cmd install -g freebuff\nfreebuff.cmd login',
    start: '.\\start.cmd',
  },
];

const code = 'overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm leading-6 text-slate-100';

export default function FreebuffPage() {
  return <InfoPage
    title="Freebuff 本地网页工作台"
    intro="把电脑上的 Freebuff 命令行放进浏览器。选一个项目目录，直接输入任务，也可以在同一 Wi-Fi 下用手机接续操作。"
    backHref="/share"
    backLabel="返回好物分享"
  >
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2>下载工作台</h2>
      <p>同一个 ZIP 包提供 macOS 和 Windows 启动脚本、源码与离线说明。请先完整解压。</p>
      <p className="mt-5 flex flex-wrap gap-3">
        <a href="/downloads/freebuff-local-web-v1.zip" download className="inline-block rounded-xl bg-blue-600 px-5 py-3 font-semibold !text-white !no-underline hover:bg-blue-700">
          下载 macOS / Windows 工作台
        </a>
        <a href="https://nodejs.org/en/download" className="inline-block rounded-xl border border-slate-300 px-5 py-3 font-semibold !no-underline">
          下载 Node.js LTS ↗
        </a>
      </p>
      <p className="text-sm">这是小产品实验室提供的本地网页工具。需要安装官方 Freebuff CLI，并使用自己的账号登录。macOS 已实测，Windows 尚未在实机验收。</p>
      <p className="rounded-xl bg-blue-50 p-4 text-sm"><strong>下载遇到超时或中断？</strong> 如果你已经在用代理，建议切到全局模式，再重试下载或安装。</p>
    </section>
    <section>
      <h2>1. 安装并登录 Freebuff</h2>
      <p>先安装 <a href="https://nodejs.org/en/download">Node.js LTS</a>。打开对应的终端，按你的系统执行。</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {commands.map(item => <div key={item.title} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
          <h3>{item.title}</h3>
          <pre className={code}><code>{item.install}</code></pre>
        </div>)}
      </div>
      <p>打开终端生成的授权链接。浏览器完成授权后，回到终端确认看到 <code>Logged in as</code>。如果系统找不到命令，关闭并重新打开终端。</p>
    </section>
    <section>
      <h2>2. 启动本地网页</h2>
      <p>进入刚解压的 <code>freebuff-local-web</code> 文件夹，在该目录打开终端或 PowerShell。</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {commands.map(item => <div key={item.title} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
          <h3>{item.title}</h3>
          <pre className={code}><code>{item.start}</code></pre>
        </div>)}
      </div>
      <p>首次启动会安装网页依赖。保持终端开着，在同一台电脑浏览器输入 <code>http://127.0.0.1:7682/</code>。填入项目目录后点「启动」。留空时使用用户目录下的 <code>freebuff-test</code>。</p>
      <figure>
        <img src="/freebuff/workspace.png" width={1200} height={700} alt="工作台上方为项目目录，底部为终端遥控按钮" className="w-full rounded-2xl border border-slate-200" />
        <figcaption className="mt-2 text-sm text-slate-600">工作台实拍。关闭网页后，电脑上的服务仍持有会话。</figcaption>
      </figure>
    </section>
    <section>
      <h2>3. 发任务、切换模型和查看额度</h2>
      <p>点终端，直接输入中文。第一次可以在测试目录输入「创建一个 hello.txt，写入 Hello, world!」，再按回车。</p>
      <p>在空白输入框时点「切换模型」，或输入 <code>/model</code> 按回车。用上下按钮选择，回车确认。额度以菜单显示为准，例如 <code>28/30 hours daily</code> 表示当时剩余 28 小时。</p>
      <figure>
        <img src="/freebuff/models.png" width={1200} height={700} alt="Freebuff 模型菜单和底部显示的剩余额度" className="w-full rounded-2xl border border-slate-200" loading="lazy" />
        <figcaption className="mt-2 text-sm text-slate-600">本次实测菜单。不同账号或网络的可用模型与额度可能不同。</figcaption>
      </figure>
    </section>
    <section>
      <h2>网络提示</h2>
      <p>如果 Freebuff 登录、模型列表或发送任务时连接不稳定，且你正在使用代理，可以切到全局模式后重试。本地地址 <code>127.0.0.1</code> 和手机访问用的局域网地址请保留直连。可用模型和额度以 Freebuff 界面为准。</p>
    </section>
    <section>
      <h2>4. 用手机打开</h2>
      <p>让手机与电脑连接同一个可信 Wi-Fi。按下载包 README 的「手机访问」一节设置电脑的局域网 IP 和访问口令，重启服务。手机打开终端打印的局域网地址，用户名填 <code>freebuff</code>，密码填你设置的口令。</p>
      <p>底栏可直接点上、下、回车、Esc、Ctrl+C 和「切换模型」。电脑和手机访问同一服务时，会操作同一个会话。默认仅监听本机，局域网模式须设置口令并手动启用。</p>
    </section>
    <section aria-labelledby="freebuff-games">
      <h2 id="freebuff-games">休息一下，玩个小游戏</h2>
      <p>小产品实验室出品，选一个喜欢的玩法，轻松玩一会儿。</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {games.map(game => <a key={game.slug} href={game.href} target="_blank" rel="noopener noreferrer" className="!text-inherit !no-underline rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-blue-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
          <img src={game.logo} alt="" width={56} height={56} loading="lazy" className="size-14 rounded-2xl object-cover" />
          <h3 className="mt-4 text-base font-bold">{game.title}</h3>
          <p className="!mt-2 text-sm !leading-6">{game.description}</p>
          <span className="mt-4 inline-block text-sm font-semibold text-blue-600">去看看 ↗</span>
        </a>)}
      </div>
    </section>
  </InfoPage>;
}
