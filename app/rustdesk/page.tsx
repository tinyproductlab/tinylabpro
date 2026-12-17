import type { Metadata } from 'next';
import { InfoPage } from '@/components/info-page';
import { ResourceActions } from '@/app/mac-windows/resource-actions';
import commands from './commands.json';
import downloads from './downloads.json';

export const metadata: Metadata = {
  title: '免费远程桌面工具 RustDesk，从安装到自建中继',
  description: '下载 Mac、Windows 客户端及 Linux x86_64、ARM64 服务端。跟着截图完成端口放行、Ubuntu 安装、systemd 自启、客户端配置与排查。',
  alternates: { canonical: '/rustdesk' },
};

const card = 'rounded-2xl border border-slate-200 bg-white p-5';
const section = 'scroll-mt-6 space-y-4';
const contents = [
  ['downloads', '下载安装包'],
  ['network', '登录服务器并放行端口'],
  ['install', '下载安装服务端'],
  ['services', '配置开机自启和中继'],
  ['clients', '安装并连接 Mac 与 Windows'],
  ['check', '验收与排查'],
  ['migration', '迁移服务器并保留 Key'],
];

export default function RustDeskPage() {
  return (
    <InfoPage
      title="免费远程桌面工具 RustDesk，从安装到自建中继"
      intro="用自己的云服务器提供 ID 注册和中继，从 Mac 或 Windows 连接另一台电脑。RustDesk 开源版免费，云主机费用取决于所选套餐。以下以 AWS Lightsail 上的 Ubuntu 24.04 为例。"
      backHref="/share"
      backLabel="返回好物分享"
      compactSidebar
      sidebar={<>
        <nav aria-label="本页目录" className={`${card} hidden space-y-3 text-sm md:block`}>
          <h2 className="font-semibold">本页目录</h2>
          {contents.map(([id, label]) => <a key={id} className="block" href={`#${id}`}>{label}</a>)}
        </nav>
        <details className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-md md:hidden">
          <summary className="cursor-pointer font-semibold">本页目录</summary>
          <nav aria-label="本页目录" className="mt-3 space-y-3">
            {contents.map(([id, label]) => <a key={id} className="block" href={`#${id}`}>{label}</a>)}
          </nav>
        </details>
      </>}
    >
      <section id="downloads" className={section}>
        <h2 className="text-2xl font-bold">下载安装包</h2>
        <p>操控和被控电脑都装客户端 1.5.4。Ubuntu 云主机安装服务端 1.1.16。下列安装包来自上游发布，字节与原包一致，本站通过 Cloudflare R2 提供下载。</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {downloads.map((file) => <article key={file.name} className={`${card} min-w-0`}>
            <h3 className="font-semibold">{file.label}</h3>
            <p className="break-all text-sm">{file.name}</p>
            <ResourceActions label="直接下载安装包" value={`/api/downloads/rustdesk/${file.name}`} link />
            <ResourceActions label="GitHub 官方直链" value={`https://github.com/rustdesk/${file.project}/releases/download/${file.version}/${file.name}`} link />
            <details>
              <summary className="cursor-pointer text-sm">校验值与对应源代码</summary>
              <ResourceActions label="官方 SHA-256" value={file.sha256} />
              <a href={file.source}>对应版本源码、子模块与构建文件</a>
            </details>
          </article>)}
        </div>
        <p>客户端和服务端均按 AGPL-3.0 发布。获取对应源码时，用 Git 检出相应版本标签并递归获取子模块。对应源码目录附有许可证和构建文件。</p>
      </section>

      <section id="network" className={section}>
        <h2 className="text-2xl font-bold">1. 登录服务器并放行端口</h2>
        <p>在自己的电脑打开终端或 PowerShell。把示例公网 IP <strong>203.0.113.57</strong>、密钥路径和 SSH 用户名换成自己的值。也可以直接使用云控制台的浏览器 SSH。</p>
        <ResourceActions label="SSH 登录命令" value={commands.ssh} />
        <p>在实例的 Networking 防火墙添加入站规则。如果服务器也启用了系统防火墙，同时允许相同端口。</p>
        <img src="/rustdesk/firewall.png" alt="防火墙规则中已开放 TCP 21115 到 21117 以及 UDP 21116" width={1064} height={456} loading="lazy" className="h-auto w-full rounded-xl border border-slate-200" />
        <ul className="list-disc space-y-2 pl-6">
          <li>TCP 21115 用于 NAT 检测。</li>
          <li>TCP 和 UDP 21116 用于 ID 服务与设备注册。</li>
          <li>TCP 21117 用于中继。</li>
        </ul>
      </section>

      <section id="install" className={section}>
        <h2 className="text-2xl font-bold">2. 下载安装服务端</h2>
        <p>SSH 登录成功后，用同一个终端在服务器上运行 <code>uname -m</code>。按输出选下面一组。命令从本站下载已校验的对应安装包，并在解压前再校验一次 SHA-256。</p>
        <details className={card}><summary className="cursor-pointer font-semibold">x86_64（Intel 或 AMD）</summary><ResourceActions label="安装命令" value={commands.x86} /></details>
        <details className={card}><summary className="cursor-pointer font-semibold">aarch64（ARM64）</summary><ResourceActions label="安装命令" value={commands.arm} /></details>
        <p>看到 <code>server.zip: OK</code> 且命令执行结束后，继续配置服务。</p>
      </section>

      <section id="services" className={section}>
        <h2 className="text-2xl font-bold">3. 配置开机自启和中继</h2>
        <p>复制下面整段命令，将 <code>public_ip</code> 的示例地址换成服务器真实的公网 IPv4。先选好中继方式，再粘贴到服务器终端执行。</p>
        <div className={`${card} space-y-3`}>
          <h3 className="font-semibold">按需要选择中继方式</h3>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>强制中继</strong>。保留示例里的 <code>ALWAYS_USE_RELAY=Y</code>，所有经这台 ID 服务器建立的远控会话都走自建中继。操作和画面回传都要绕经服务器，延时取决于两端到服务器的线路，也会消耗服务器带宽和流量配额。</li>
            <li><strong>优先直连</strong>。把 <code>ALWAYS_USE_RELAY</code> 改成 <code>N</code>。两端能直连时，远控数据直接在两台电脑之间传输，通常更快，也省服务器流量。直连失败时仍会使用自己的中继。</li>
          </ul>
          <p>已有部署要切换模式，可编辑 <code>/etc/systemd/system/rustdesk-hbbs.service</code> 中的这一项，再执行 <code>sudo systemctl daemon-reload</code> 和 <code>sudo systemctl restart rustdesk-hbbs</code>，然后重新发起会话。</p>
        </div>
        <ResourceActions label="创建并启动 ID 服务" value={commands.systemd} />
        <p>ID 服务首次启动会生成公钥。复制下一条命令实际输出的完整一行，包含末尾的等号。下面的红色文本是虚构输出。</p>
        <ResourceActions label="读取服务端公钥" value={commands.key} />
        <pre className="overflow-x-auto rounded-lg bg-slate-100 p-3 text-sm font-semibold text-red-800">hJ0R8sQcsy9TAES4cdmsfsc1TOG69/bqTrur77Tk068=</pre>
        <p>拿到公钥后，启动中继并设为开机自启。</p>
        <ResourceActions label="启动中继服务" value={commands.relay} />
      </section>

      <section id="clients" className={section}>
        <h2 className="text-2xl font-bold">4. 安装并连接 Mac 与 Windows</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={card}>
            <h3 className="font-semibold">Mac 安装</h3>
            <p>点苹果菜单 →「关于本机」，查看是 Apple 芯片还是 Intel。到<a href="#downloads">下载区</a>取对应的 <code>.dmg</code>，打开后把 RustDesk 拖到「应用程序」，再从「应用程序」启动。</p>
          </div>
          <div className={card}>
            <h3 className="font-semibold">Windows 安装</h3>
            <p>打开「设置 → 系统 → 关于」，查看「系统类型」。Intel 或 AMD 的 64 位机器下载 x86_64 版，ARM 机器下载 ARM64 版。双击下载的 <code>.msi</code>，按向导安装后从开始菜单启动 RustDesk。</p>
          </div>
        </div>
        <p>控制端和被控端都装好后，打开「设置 → 网络」。如有需要先解锁，然后进入「ID/中继服务器」。</p>
        <img src="/rustdesk/client-network.jpg" alt="RustDesk 网络设置页，显示解锁网络设置及 ID／中继服务器入口" width={1600} height={1200} loading="lazy" className="h-auto w-full rounded-xl border border-slate-200" />
        <dl className={`${card} grid gap-2 sm:grid-cols-[10rem_1fr]`}>
          <dt className="font-semibold">ID 服务器</dt><dd><code>203.0.113.57:21116</code>（换成你的地址）</dd>
          <dt className="font-semibold">中继服务器</dt><dd><code>203.0.113.57:21117</code>（换成你的地址）</dd>
          <dt className="font-semibold">Key</dt><dd>第 3 步读到的服务端公钥</dd>
          <dt className="font-semibold">API 服务器</dt><dd>留空</dd>
          <dt className="font-semibold">使用 WebSocket</dt><dd>关闭</dd>
        </dl>
        <p>保存后，等两台都显示「就绪」。在主控端输入被控端首页的 RustDesk ID，然后由被控端接受，或输入被控端的一次性密码。Mac 被控时，按系统提示授权屏幕录制和辅助功能。</p>
      </section>

      <section id="check" className={section}>
        <h2 className="text-2xl font-bold">5. 验收与排查</h2>
        <ResourceActions label="在服务器上检查运行状态和日志" value={commands.verify} />
        <p>确认两个服务已启用并且均为 <code>active</code>。两台客户端都显示「就绪」后，从主控端通过被控端的 ID 发起一次真实桌面连接。能看到远程画面、移动鼠标并输入文字，才算通过。</p>
        <p>验收时在会话工具栏打开「显示质量监视器」，确认连接是直连还是中继，并记录稳定后的会话延时。对比两种模式时用同一对电脑和同一网络。服务器端口连通或模拟中继回包只用于排查，不能代替桌面会话的实测。</p>
        <p>Windows 显示「未就绪」时，核对地址、公钥和 WebSocket 设置，再把下面的示例地址换成自己的公网 IP，从 Windows PowerShell 测试。</p>
        <ResourceActions label="Windows TCP 连通性测试" value={commands.windows} />
        <p>TCP 通过后如果仍未就绪，继续检查 UDP 21116 的云防火墙规则及客户端日志。上面的 PowerShell 命令只检查 TCP。</p>
      </section>

      <section id="migration" className={section}>
        <h2 className="text-2xl font-bold">6. 迁移服务器并保留 Key</h2>
        <ol className="list-decimal space-y-3 pl-6">
          <li>在新机器安装 RustDesk 服务端，创建服务用户并放行端口。迁移数据前，先让新机器上的两个服务保持停止。</li>
          <li>在旧机器停止 <code>rustdesk-hbbs</code> 和 <code>rustdesk-hbbr</code> 后，通过 SSH 把整个 <code>/var/lib/rustdesk-server</code> 目录复制到新机器上的同一路径。目录包含数据库、公钥和与之配对的私钥，复制后只允许服务账号访问。</li>
          <li>在新机器确认数据目录归 <code>rustdesk:rustdesk</code> 所有，权限为 <code>0700</code>。按第 3 步设置新公网 IP，让 <code>hbbs</code> 公告新的中继地址，然后启动两个服务。用 <code>id_ed25519.pub</code> 核对公钥与旧机器一致。</li>
          <li>在两台客户端的「ID/中继服务器」里，只把 ID 服务器和中继服务器的地址换成新 IP。沿用相同端口时端口号也照旧，<strong>Key 不用重新填写</strong>。保存后再按第 5 步连接验收。</li>
        </ol>
      </section>
    </InfoPage>
  );
}
