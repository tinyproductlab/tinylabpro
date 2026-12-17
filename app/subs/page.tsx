import type { Metadata } from 'next';
import { InfoPage } from '@/components/info-page';
import { CommandBlock } from './command-block';
import styles from './page.module.css';

const title = '订阅账本';
const description = '用 alwaysdata 免费主机部署 PHP + SQLite 订阅账本，附 Mac、Windows 操作与常见报错。';
const sourceUrl = '/subs/subscription-ledger-source.zip?v=pwa';
const ledgerUrl = 'https://tinylab-ledger.alwaysdata.net/subscriptions/';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/subs' },
};

const sections = [
  ['account', '开通免费主机'],
  ['ssh', '用 SSH 登录'],
  ['upload', '上传源码'],
  ['password', '生成账本密码'],
  ['open', '打开并验证账本'],
  ['install', '把账本装到设备上'],
  ['troubleshooting', '常见报错'],
];

const passwordCommand = String.raw`(
  umask 077
  php -r '
    $file = getenv("HOME") . "/subscription-data/password.hash";
    if (is_file($file)) exit("Password already set.\n");
    $handle = @fopen($file, "x");
    if (!$handle) exit("Cannot create hash file.\n");
    $password = bin2hex(random_bytes(16));
    $hash = password_hash($password, PASSWORD_DEFAULT);
    if (fwrite($handle, $hash) !== strlen($hash)) {
      fclose($handle); unlink($file); exit(1);
    }
    fclose($handle);
    echo "Password: ", $password, PHP_EOL;
  '
)`;

const aiPrompt = `请写一个单文件 index.php 的个人订阅账本，用 PHP 8 和 PDO SQLite，部署到 alwaysdata。
支持新增、编辑、删除，记录名称、金额、币种、月付或年付、扣费日期和状态。
按周期推算续费，统计未来 30 天各币种的预计扣费。
已停用的订阅不计入，待取消的订阅仍计入。
支持单管理员登录与 CSRF 防护。SQLite 文件和密码哈希必须放在网站目录外，避免公开访问。
请提供完整代码和与你生成的代码匹配的目录、初始化以及验证步骤。所有域名和账号使用占位符。`;

function Screenshot({ file, alt }: { file: string; alt: string }) {
  return (
    <figure className="!m-0">
      <a href={`/subs/${file}`} target="_blank" rel="noreferrer" aria-label={`查看大图：${alt}`}>
        <img
          src={`/subs/${file}`}
          alt={alt}
          loading="lazy"
          className="h-auto w-full rounded-xl border border-slate-200"
        />
      </a>
    </figure>
  );
}

export default function SubscriptionLedgerPage() {
  return (
    <InfoPage title={title} intro={description} backHref="/share" backLabel="返回好物分享" className={styles.page}>
      <div className="flex flex-wrap items-center gap-3">
        <a href={sourceUrl} download className="inline-flex rounded-lg bg-[#2954e8] px-4 py-2 font-semibold !text-white hover:bg-blue-700">
          下载源码（ZIP）
        </a>
        <a href="#account" className="inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold !text-slate-800 hover:bg-slate-50">
          查看教程
        </a>
        <a href="/xray" className="inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold !text-slate-800 hover:bg-slate-50">
          节点搭建教程
        </a>
      </div>
      <Screenshot file="ledger-preview.png" alt="订阅账本示例，包含未来 30 天预计扣费和订阅列表" />
      <p>账本能记录网盘、音乐会员和域名的月付或年付，算出下一次扣费及未来 30 天的预计支出。上图用的是虚构数据。</p>
      <p>源码包已加入 PWA 配置。通过 HTTPS 部署后，可以在支持的浏览器里把账本添加到手机主屏幕，或安装到电脑上。以后点图标就能打开。</p>

      <nav aria-label="教程目录" className="flex flex-wrap gap-x-5 gap-y-2 rounded-xl border border-slate-200 bg-white p-4">
        {sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>

      <section id="account" className="scroll-mt-5 space-y-4">
        <h2>开通免费主机</h2>
        <ol>
          <li>打开 <a href="https://www.alwaysdata.com/en/offers/">alwaysdata 价目页</a>。在 Free 套餐卡片底部点 <strong>Subscribe</strong>，填写邮箱和登录密码。按页面提示完成注册和验证。</li>
          <li>打开欢迎邮件里的验证链接。进入后台开通托管账号，<strong>Product</strong> 选 Free，<strong>Name</strong> 填自己的托管账号名，再设置默认用户密码。</li>
          <li>看到账号已创建后，记下账号名。这个名字会用于默认网页地址和 SSH 登录。后面的 <code>YOURACCOUNT</code> 都要换成你自己的。</li>
        </ol>
        <Screenshot file="choose-free.jpg" alt="在 alwaysdata 价目页找到 Free，并点击 Subscribe" />
        <Screenshot file="signup.jpg" alt="alwaysdata 注册页面和可能出现的验证提示" />
        <Screenshot file="create-account.jpg" alt="选择免费套餐并确认托管账号已创建" />
      </section>

      <section id="ssh" className="scroll-mt-5 space-y-4">
        <h2>用 SSH 登录服务器</h2>
        <p>在 alwaysdata 后台打开 <strong>Remote access → SSH/SFTP</strong>。找到 <strong>SSH host</strong> 和表格里的 <strong>Name</strong>。以下命令以默认命名方式为例，如果面板给出的值不同，以面板为准。</p>
        <Screenshot file="ssh-panel.jpg" alt="alwaysdata 后台的 Remote access、SSH host 和 SSH 登录名" />
        <ul>
          <li><strong>Mac</strong> 按 Command + 空格，输入「终端」并打开。</li>
          <li><strong>Windows</strong> 打开开始菜单，搜索并打开 PowerShell 或 Windows Terminal。</li>
        </ul>
        <CommandBlock label="在 Mac 终端或 Windows PowerShell 运行" code="ssh YOURACCOUNT@ssh-YOURACCOUNT.alwaysdata.net" />
        <p>首次连接时，可以点 SSH 面板里的 <strong>Show fingerprints</strong>，核对指纹后在终端输入 <code>yes</code>。继续输入开通时设置的 SSH 密码。输入密码时屏幕不会显示字符，输完按回车。</p>
        <p><strong>成功时</strong>，提示符会变成类似 <code>YOURACCOUNT@ssh2:~$</code> 的样子。先保持这个窗口打开，后面还会用它执行服务器端命令。</p>
      </section>

      <section id="upload" className="scroll-mt-5 space-y-4">
        <h2>上传源码</h2>
        <p><a href={sourceUrl} download>下载源码 ZIP</a>，解压后找到 <code>index.php</code>、<code>manifest.webmanifest</code> 和 <code>pwa</code> 文件夹。它们需要一起上传。</p>
        <details className="rounded-xl border border-slate-200 bg-white p-4">
          <summary className="cursor-pointer font-semibold">也可以让 AI 写自己的版本</summary>
          <p>把提示词交给 AI，采用它生成的目录和密码初始化说明，再沿用本文的 SSH 和建站方法。</p>
          <CommandBlock label="可复制的 AI 提示词" code={aiPrompt} />
        </details>
        <h3>先在远程窗口创建目录</h3>
        <CommandBlock label="在刚才登录的 SSH 窗口运行" code="mkdir -p ~/www/subscriptions ~/subscription-data && chmod 700 ~/subscription-data" />
        <p>命令执行完回到提示符且没有报错，就可以继续。网页代码放在 <code>www/subscriptions</code>，数据库和密码哈希放在网站目录之外的 <code>subscription-data</code>。</p>
        <h3>再从自己的电脑上传文件</h3>
        <ul>
          <li><strong>Mac</strong> 在访达里找到 <code>index.php</code> 所在的文件夹，右键选「在文件夹位置新建终端窗口」。如果菜单里没有该选项，新开终端，输入 <code>cd</code> 和一个空格，把文件夹拖进终端再按回车。</li>
          <li><strong>Windows</strong> 用文件资源管理器打开 <code>index.php</code> 所在的文件夹，在地址栏输入 <code>powershell</code> 并按回车。请先解压 ZIP，再打开实际存放文件的目录。</li>
        </ul>
        <CommandBlock label="在自己的电脑上运行，换掉 YOURACCOUNT" code="scp -r index.php manifest.webmanifest pwa YOURACCOUNT@ssh-YOURACCOUNT.alwaysdata.net:www/subscriptions/" />
        <p>输入 SSH 密码，等所有文件传输完成。回到远程 SSH 窗口，用下面的命令核对 PHP 文件、清单和图标。</p>
        <CommandBlock label="在服务器核对上传结果" code="ls -l ~/www/subscriptions/index.php ~/www/subscriptions/manifest.webmanifest ~/www/subscriptions/pwa" />
      </section>

      <section id="password" className="scroll-mt-5 space-y-4">
        <h2>生成账本登录密码</h2>
        <p>回到显示远程提示符的 SSH 窗口，复制整段命令并运行一次。它会生成随机密码，终端显示 <code>Password:</code> 和一串 32 位字符。复制后面的字符，存到自己的密码管理器。服务器保存密码哈希。</p>
        <CommandBlock label="在服务器生成账本密码" code={passwordCommand} />
        <p><strong>网页登录用户名固定为 <code>owner</code></strong>，密码用这次生成的字符。之前用来进入远程终端的 SSH 密码是另一个密码。</p>
      </section>

      <section id="open" className="scroll-mt-5 space-y-4">
        <h2>配置站点，打开账本</h2>
        <ol>
          <li>回到 alwaysdata 后台，进入 <strong>Web → Sites</strong>。若已经有默认域名的 PHP 站点，编辑那一项；没有就点 <strong>Add a site</strong>。</li>
          <li>地址填 <code>YOURACCOUNT.alwaysdata.net</code>，类型选 <strong>PHP</strong>，根目录填 <code>www/</code>，保存。账本在这个目录的 <code>subscriptions</code> 子目录下。</li>
          <li>用浏览器打开 <code>https://YOURACCOUNT.alwaysdata.net/subscriptions/</code>。在登录框输入 <code>owner</code> 和刚生成的账本密码。</li>
          <li>在页面上添加一条示例订阅，例如 18 元、每月续费、下次扣费日期在未来 30 天内。刷新后记录仍在，预计扣费里也能看到这笔金额，就搭好了。</li>
        </ol>
        <Screenshot file="php-site.jpg" alt="Web → Sites 的 PHP 站点地址和 www 根目录配置" />
        <Screenshot file="web-login.png" alt="订阅账本的 HTTPS 登录弹窗" />
        <Screenshot file="add-edit.jpg" alt="用示例数据添加和编辑订阅" />
        <p><a href={ledgerUrl}>打开我部署的账本实例（需要登录）</a></p>
      </section>

      <section id="install" className="scroll-mt-5 space-y-4">
        <h2>把账本装到手机或电脑</h2>
        <p>先用浏览器通过 HTTPS 打开你部署的账本并登录。安装后，设备上的图标会直接打开该账本，使用时需要联网。</p>
        <ul>
          <li><strong>iPhone</strong> 用 Safari 打开账本，点「分享 → 添加到主屏幕」，开启「作为网页 App 打开」后添加。</li>
          <li><strong>Android</strong> 用 Chrome 打开账本，在菜单里找「安装应用」或「添加到主屏幕」。</li>
          <li><strong>Mac 和 Windows</strong> 在支持的 Chrome 或 Edge 里打开账本，使用地址栏里的安装图标，或在浏览器菜单里找安装选项。</li>
        </ul>
        <p>如果看不到安装入口，先检查网址是否为 HTTPS，再确认清单和 <code>pwa</code> 图标目录已上传。</p>
      </section>

      <section id="troubleshooting" className="scroll-mt-5 space-y-4">
        <h2>常见报错怎么处理</h2>
        <dl className="space-y-4">
          <div><dt className="font-bold">Windows 提示找不到 ssh 或 scp</dt><dd>在 Windows 的「可选功能」中安装 OpenSSH 客户端，关闭并重开 PowerShell，再试一次。</dd></div>
          <div><dt className="font-bold">SSH 提示 Permission denied</dt><dd>在 SSH/SFTP 页面重新核对 Name 和 SSH host，输入托管账号的 SSH 密码。如果是主机指纹不匹配，先核对面板里的指纹，再继续连接。</dd></div>
          <div><dt className="font-bold">上传提示 No such file or directory</dt><dd>如果找不到本机的 index.php，重新在解压后的源码目录打开本机终端。如果找不到远程目标目录，回到 SSH 窗口执行创建目录的命令，再上传一次。</dd></div>
          <div><dt className="font-bold">生成密码提示 Cannot create hash file</dt><dd>先确认自己在远程窗口，再确认已创建私有目录 <code>~/subscription-data</code>。如果提示 Password already set，说明已有账本密码；直接使用原密码，重复运行不会覆盖它。</dd></div>
          <div><dt className="font-bold">浏览器反复弹出登录框，或显示 401</dt><dd>用户名填 owner，密码填终端输出里 Password: 之后的字符。无痕窗口可以避免浏览器重复提交之前填错的密码。</dd></div>
          <div><dt className="font-bold">默认地址一直返回 404 Site not found</dt><dd>先核对 Web → Sites 的默认域名和访问路径。如果地址无误仍持续返回 404，可以尝试改托管账号名，再用新的默认域名访问。</dd></div>
          <div><dt className="font-bold">改名后返回 502 或页面报 500</dt><dd>先在 Web → Sites 的站点日志里看具体错误。我改名后遇到 Apache 仍引用旧主目录，重新保存 PHP 站点后恢复。若日志提示找不到数据库驱动，则检查站点选用的 PHP 是否启用了 PDO SQLite。</dd></div>
        </dl>
      </section>
    </InfoPage>
  );
}
