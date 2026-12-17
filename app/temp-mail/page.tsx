import type { Metadata } from 'next';
import { InfoPage } from '@/components/info-page';

const title = '用 Cloudflare 和 GoogieHost 搭一个 30 分钟临时邮箱';

export const metadata: Metadata = {
  title,
  description: '从已开通的主机和域名开始，配置全收转发、发布临时邮箱网页并验证邮件到期清理。',
  alternates: { canonical: '/temp-mail' },
};

const steps = [
  {
    title: '1. 创建专用转发邮箱',
    text: '在 DirectAdmin 打开「电子邮件管理器 → 信箱账号 → 建立账号」。创建一个专用邮箱，记下完整地址和 IMAP 主机。示例邮箱配额为 50 MB。这个邮箱会定期清理过期邮件。',
    images: [['14-create-forwarding-mailbox.jpg', 'DirectAdmin 创建专用邮箱']],
  },
  {
    title: '2. 验证 Cloudflare 转发目标',
    text: '在 Cloudflare 打开「电子邮件服务 → 邮件路由 → 目标地址」，添加刚建的邮箱。回到 DirectAdmin，点邮箱旁的「登入 Webmail」，打开 Cloudflare 发来的验证信并点击链接。',
    images: [['15-cloudflare-forwarding-target.jpg', '在邮件路由添加目标地址'], ['16-forwarding-target-verified.jpg', 'Cloudflare 确认目标邮箱已验证']],
  },
  {
    title: '3. 开启全收转发',
    text: '在「邮件路由 → 接入域名」选收信域名，核对 Cloudflare 列出的记录并激活。进入「路由规则 → 全收 → 编辑」，操作选「发送到电子邮件」，目标选已验证的邮箱。保存后开启全收，确认状态为「活跃」。',
    images: [['17-email-routing-dns.jpg', '核对邮件路由的 MX 记录'], ['18-catch-all-forwarding.jpg', '全收规则的操作与目标地址'], ['19-catch-all-enabled.jpg', '核对全收的转发目标']],
  },
  {
    title: '4. 部署网页和自动清理',
    text: '下载并解压源码，按上面的表格替换示例配置。下面是本次实测的 Wrangler 发布方式。所有命令都在自己电脑的终端里、解压后的源码目录中执行。',
    images: [['20-worker-www-domain.jpg', '网页域名指向 Worker'], ['21-worker-cron.jpg', '每分钟运行一次的清理触发器']],
  },
  {
    title: '5. 发一封信验收',
    text: '打开自己的网页，从外部邮箱给页面生成的地址发一封信。收到后，正文会直接显示。也可以在无痕窗口生成第二个地址，确认两个窗口只显示各自的来信。邮件到达专用邮箱满 30 分钟后从网页隐藏，随后由定时任务清除。',
    images: [],
  },
];

export default function TempMailPage() {
  return (
    <InfoPage title={title} intro="用 Cloudflare 接收和转发邮件，用 GoogieHost 专用邮箱暂存来信。访客在网页生成随机地址，收到邮件后直接看正文。" backHref="/share" backLabel="返回好物分享">
      <p><a href="https://www.testmail.eu.cc/">体验临时邮箱</a> · <a href="/downloads/temp-mail-source.zip" download>下载部署源码</a></p>
      <h2>开始前准备</h2>
      <p>收信域名已在 Cloudflare 显示「活动」，GoogieHost 主机已开通并能登录 DirectAdmin。准备好收信域名、网页域名、IMAP 主机和专用邮箱。收信域名用来生成邮箱地址，网页域名用来打开收件箱。</p>
      <div className="overflow-x-auto">
        <table>
          <thead><tr><th>要填写的信息</th><th>从哪里找</th><th>源码里的位置</th></tr></thead>
          <tbody>
            <tr><td>收信域名</td><td>Cloudflare 邮件路由中启用全收的域名</td><td>worker.js 的 domains 和 page.html 的邮箱后缀选项</td></tr>
            <tr><td>网页域名</td><td>Cloudflare 中准备用来打开页面的域名</td><td>wrangler.toml 的 routes，替换示例域名并删除不用的条目</td></tr>
            <tr><td>IMAP 主机和邮箱地址</td><td>DirectAdmin 的邮箱连接设置</td><td>imap.js 的 host、user 和转发头校验中的邮箱</td></tr>
            <tr><td>Worker 名称</td><td>在 Cloudflare 中给这个项目取的名称</td><td>wrangler.toml 的 name，与控制台名称一致</td></tr>
          </tbody>
        </table>
      </div>
      {steps.map(step => (
        <section key={step.title}>
          <h2>{step.title}</h2>
          <p>{step.text}</p>
          {step.title.startsWith('1.') && (
            <ol>
              <li>先在面板顶部核对域名。用户名栏只填前缀，例如 <code>box</code>，完整地址由面板补上域名。</li>
              <li>设定邮箱密码和配额，点「建立账号」。回到列表确认新账号出现，并打开该账号的邮件客户端设置，记录 IMAP 主机名。程序使用 IMAP over TLS，端口为 <code>993</code>。</li>
            </ol>
          )}
          {step.title.startsWith('2.') && (
            <ol>
              <li>Cloudflare 里填写完整邮箱地址，点「添加地址」。列表起初显示「待验证」。</li>
              <li>在专用邮箱的收件箱和垃圾邮件里找验证信。点击信里的验证链接后，回到 Cloudflare 刷新，确认目标地址显示「已验证」。</li>
            </ol>
          )}
          {step.title.startsWith('3.') && (
            <ol>
              <li>专门用于临时收信的域名可以按向导添加 Cloudflare 提供的 MX 和 TXT 记录。如果这个域名已有正式邮箱，先选一个独立的收信域名，避免覆盖现有 MX。</li>
              <li>「发送到电子邮件」规则保存后还有一个独立的全收开关。确认开关启用，状态为「活跃」，目标是已验证的专用邮箱。</li>
              <li>用外部邮箱向同一域名下两个从未创建过的地址各发一封测试信。在 Webmail 打开两封邮件的原始邮件头，确认 <code>X-Forwarded-For</code> 分别包含原始收件地址和专用邮箱地址。网页靠这个字段分信。</li>
            </ol>
          )}
          {step.title.startsWith('4.') && (
            <ol>
              <li>安装 Node.js 22 或以上版本。解压后，在终端进入同时包含 <code>wrangler.toml</code>、<code>package.json</code> 和 <code>package-lock.json</code> 的目录。</li>
              <li>按表格改文件。单域名部署请同步调整 <code>worker.js</code> 的收信域名列表和 <code>page.html</code> 的下拉菜单，确保默认选项也是自己的收信域名。如果页面有 canonical 链接，也改成自己的网页网址。</li>
              <li>在 <code>imap.js</code> 更新 <code>host</code> 和 <code>user</code>，并更换 <code>X-Forwarded-For</code> 正则中专用邮箱的部分。比如邮箱 <code>box@example.com</code> 在正则中写成 <code>{'box@example\.com'}</code>。</li>
              <li>在 <code>wrangler.toml</code> 选择一个新 Worker 名称。将 <code>[[routes]]</code> 的 <code>pattern</code> 改成网页域名，例如 <code>www.example.com</code>，保留 <code>custom_domain = true</code>，移除不用的示例路由。核对网页域名归属当前 Cloudflare 账号，并确认它没有被其他站点占用。</li>
              <li>依次执行 <code>npm ci</code>、<code>npx --yes wrangler@4.125.0 login</code> 和 <code>npx --yes wrangler@4.125.0 whoami</code>。在浏览器授权后，用最后一条命令核对账号。</li>
              <li>执行 <code>npx --yes wrangler@4.125.0 deploy</code>。看到新 Worker 和自定义域名后，在 Cloudflare 打开「Workers 和 Pages → 新 Worker → 设置 → 变量和密钥」。</li>
              <li>选择「添加」，类型用「密钥」，分别设置 <code>IMAP_PASSWORD</code> 为专用邮箱密码，<code>SESSION_KEY</code> 为单独生成的随机值。可执行 <code>openssl rand -hex 32</code> 生成后者。保存并部署。密码和密钥只填在 Worker 的密钥设置中。</li>
              <li>在同一 Worker 的「设置 → 域和路由」核对域名。在「设置 → 触发事件 → Cron 触发器」确认有 <code>* * * * *</code>，即每分钟检查一次。邮件从到达专用邮箱起满 30 分钟才符合清理条件。</li>
            </ol>
          )}
          {step.title.startsWith('5.') && (
            <ol>
              <li>网页无来信时，先查 Cloudflare「邮件路由 → 活动日志」，再查 GoogieHost Webmail。两处都有记录而网页为空时，检查网页选中的后缀和原始邮件头是否一致。</li>
              <li>分别用普通窗口和无痕窗口发信测试，每个窗口应只显示发给自己的来信。</li>
              <li>等同一封测试信满 30 分钟，刷新网页确认已隐藏。等清理任务执行后，再在 Webmail 核对它已从专用邮箱收件箱删除。</li>
            </ol>
          )}
          {step.images.map(([file, caption]) => (
            <figure key={file} className="my-5">
              <img src={'/temp-mail/' + file} alt={caption} loading="lazy" className="h-auto max-w-full rounded-xl border border-slate-200" />
              <figcaption className="mt-2 text-sm text-slate-600">{caption}</figcaption>
            </figure>
          ))}
        </section>
      ))}
      <p>搭建时有不懂的地方，欢迎私信「小产品实验室」，也可以在公众号文章的评论区说说你卡在哪一步。</p>
    </InfoPage>
  );
}
