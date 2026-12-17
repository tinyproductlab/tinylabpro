import { CopyName } from '@/app/LXI/copy-name';
import { tools } from '@/lib/tool-catalog';

const commands = {
  ssh: 'chmod 600 ~/.ssh/server_key.pem\nssh -i ~/.ssh/server_key.pem azureuser@203.0.113.10',
  inspect: 'cat /etc/os-release\nuname -m\nfree -h\ndf -h /\nsudo ss -lntp\nsudo ufw status',
  install: 'curl -fsSL https://raw.githubusercontent.com/XTLS/Xray-install/main/install-release.sh -o /tmp/xray-install.sh\nsudo bash /tmp/xray-install.sh install',
  upload: 'scp -i ~/.ssh/server_key.pem configure-node.py azureuser@203.0.113.10:~/',
  configure: 'sudo python3 ~/configure-node.py --address 203.0.113.10 --user azureuser',
  verify: 'sudo /usr/local/bin/xray run -test -config /usr/local/etc/xray/config.json\nsystemctl is-active xray\nsystemctl is-enabled xray\nsudo ss -lntp | grep :44444',
  client: 'python3 -c \'import json; from pathlib import Path; print(json.loads((Path.home()/"vless-client.json").read_text())["uri"])\'',
  test: 'nc -vz -w 5 203.0.113.10 44444',
  logs: 'sudo journalctl -u sing-box -n 100 --no-pager\nsudo journalctl -u sing-box -f',
  maintenance: 'sudo systemctl restart sing-box\nsudo systemctl stop sing-box\nsudo systemctl start sing-box',
};
function Command({ title, value }: { title: string; value: string }) {
  return <div className="my-5 min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><span className="font-semibold">{title}</span><CopyName name={value} label={`复制${title}`} /></div>
    <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm leading-7 text-slate-100"><code>{value}</code></pre>
  </div>;
}
function Screenshot({ file, alt, caption }: { file: string; alt: string; caption: string }) {
  return <figure className="my-6">
    <a href={`/azure-vless/${file}`} target="_blank" rel="noopener noreferrer" aria-label={`打开原图 ${alt}`}>
      <img src={`/azure-vless/${file}`} alt={alt} loading="lazy" className="mx-auto max-h-[640px] max-w-full rounded-xl border border-slate-200 object-contain" />
    </a>
    <figcaption className="mt-3 text-sm leading-6 text-slate-600">{caption} 点击图片可查看原图。</figcaption>
  </figure>;
}
const games = tools.filter(tool => ['qigugu', 'numgugu', 'catbox'].includes(tool.slug));

export function NodeGuide() {
  return <div>
    <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
      <h2 id="node-overview" className="scroll-mt-8">本次实测</h2>
      <p>2026 年 11 月 20 日，Ubuntu 24.04.5 LTS、x86_64、约 836 MiB 内存，最初安装 Xray 26.11.9，后因 Karing 1.2.25 的 REALITY 握手兼容问题，迁移到 sing-box 1.14.4。节点采用 VLESS + REALITY + xtls-rprx-vision，最终监听 TCP 44444。放行云端入站规则后，Mac 独立客户端完整代理请求测试成功。</p>
      <p className="text-sm">本文服务器 IP、用户名和个人路径均为示例。203.0.113.10 是文档示例地址，请换成自己的公网 IP。用户已确认手机网页可正常访问，Karing 截图显示本次测速为 91 ms。实际延迟会随网络变化。</p>
      <a href="/downloads/azure-vless-reality-guide.zip" download className="mt-3 inline-block rounded-xl bg-blue-600 px-5 py-3 font-semibold !text-white !no-underline">下载部署资料包</a>
      <p className="text-sm">包含脱敏步骤、参数化配置脚本、使用说明与小产品实验室公众号二维码。脚本在自己的服务器上生成凭证。</p>
    </section>
    <section>
      <h2 id="node-prepare" className="scroll-mt-8">准备自己的服务器信息</h2>
      <p>准备一台已开通的 Ubuntu 云主机、它的公网 IP、SSH 用户名和对应私钥。下文以 azureuser 为示例用户名。配置阶段需要该用户具备 sudo 权限。</p>
      <Command title="Mac 本地终端登录" value={commands.ssh} />
      <Command title="登录后检查系统和端口" value={commands.inspect} />
      <p>22 是本次 SSH 的登录端口。节点选用另一个空闲端口 44444，云端规则、服务器配置与客户端需要一致。</p>
    </section>
    <section>
      <h2 id="node-install" className="scroll-mt-8">安装 Xray</h2>
      <p>在服务器中执行 XTLS 官方安装脚本。本次装到的版本为 26.11.9，以后安装时可能获得更新版本。安装器会创建 xray 服务用户和 systemd 服务。</p>
      <Command title="服务器安装命令" value={commands.install} />
      <p><a href="https://github.com/XTLS/Xray-install">XTLS 官方安装说明</a></p>
    </section>
    <section>
      <h2 id="node-configure" className="scroll-mt-8">生成节点配置</h2>
      <p>将资料包解压，在 Mac 本地进入 configure-node.py 所在目录，把脚本上传到自己的服务器。</p>
      <Command title="Mac 上传配置脚本" value={commands.upload} />
      <p>回到服务器 SSH 窗口，替换公网 IP 和用户名后执行。脚本用于新建节点，遇到已有入站配置或客户端文件会退出。</p>
      <Command title="服务器生成配置" value={commands.configure} />
      <p>脚本随机生成 UUID、X25519 密钥与 shortId，写入服务配置并启用自动启动。服务器私钥留在 /usr/local/etc/xray/config.json，客户端资料写到 SSH 用户目录下的 vless-client.json。</p>
      <p>这次使用 www.apple.com 作为 REALITY 目标和 SNI，目标站点端口为 443，节点入站端口为 44444。脚本默认值来自这次实测。Xray 对常用目标域名和非 443 入站端口会给出封锁风险提示，连通性需要在自己的网络上验证。</p>
      <Command title="检查配置和服务" value={commands.verify} />
      <p><a href="https://github.com/XTLS/REALITY">REALITY 官方配置参考</a></p>
    </section>
    <section>
      <h2 id="node-karing" className="scroll-mt-8">Karing 的 REALITY 兼容性修复</h2>
      <p>本次 Karing 版本为 1.2.25.2802。它对 Xray 26.11.9 的请求到达了服务器，但日志显示 REALITY 验证失败。Karing 官方仓库有相同版本的已知问题。</p>
      <p><a href="https://github.com/KaringX/karing/issues/1952">查看 Karing 官方问题记录</a></p>
      <p>本次改用 sing-box 1.14.4 服务端，沿用原 UUID、REALITY 密钥和 TCP 44444。使用 Karing 复现这套部署时，在上一步后继续安装 sing-box，并把资料包中的 migrate-to-sing-box.py 上传到服务器。</p>
      <Command title="服务器安装 sing-box" value={'curl -fsSL https://sing-box.app/install.sh -o /tmp/install-sing-box.sh\nsudo sh /tmp/install-sing-box.sh'} />
      <Command title="Mac 上传兼容迁移脚本" value={'scp -i ~/.ssh/server_key.pem migrate-to-sing-box.py azureuser@203.0.113.10:~/'} />
      <Command title="服务器迁移并验证" value={'sudo python3 ~/migrate-to-sing-box.py\nsudo sing-box check -c /etc/sing-box/config.json\nsystemctl is-active sing-box\nsystemctl is-enabled sing-box'} />
      <p>迁移后实际运行服务名为 sing-box。脚本停止 xray 并取消其开机启动，保留原配置供回退。若新服务启动失败，会尝试恢复原服务。客户端下载链接继续使用原来的参数。</p>
      <p><a href="https://sing-box.sagernet.org/installation/package-manager/">sing-box 官方安装说明</a></p>
    </section>
    <section>
      <h2 id="node-port" className="scroll-mt-8">Azure 放行 TCP 44444</h2>
      <p>在 Azure 门户打开虚拟机，进入「网络设置」，找到关联的网络安全组，点「创建端口规则」，选择「入站端口规则」。本次初始只有 SSH 22 入站规则，需要另外添加节点端口。</p>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full text-left text-base"><thead><tr><th className="p-3">字段</th><th className="p-3">填写内容</th></tr></thead><tbody>
        {[
          ['源', 'Any'], ['源端口范围', '*'], ['目标', 'Any'], ['服务', 'Custom'],
          ['目标端口范围', '44444'], ['协议', 'TCP'], ['操作', '允许'],
          ['优先级', '1000，冲突时选择空闲值，并确保在阻止该连接的规则前生效'], ['名称', 'allow-vless-44444'],
        ].map(([label, value]) => <tr key={label} className="border-t border-slate-200"><th scope="row" className="p-3 font-medium">{label}</th><td className="p-3">{value}</td></tr>)}
      </tbody></table></div>
      <Screenshot file="azure-inbound-menu.png" alt="Azure 创建端口规则菜单中的入站端口规则" caption="选择入站端口规则。" />
      <Screenshot file="azure-inbound-44444.png" alt="Azure 入站目标端口 44444，TCP，允许，优先级 1000" caption="本次使用 TCP 44444。服务选 Custom，名称可填 allow-vless-44444。" />
      <p>点「添加」保存。若网卡和子网都关联安全组，检查两处有效规则。服务器系统防火墙若已启用，也需要允许该端口。</p>
    </section>
    <section>
      <h2 id="node-import" className="scroll-mt-8">导入自己的节点</h2>
      <p>在服务器读取刚生成的 uri 字段，复制完整 vless 链接，在支持 VLESS REALITY 的客户端中导入。</p>
      <Command title="服务器显示导入链接" value={commands.client} />
      <p>客户端选择 TCP、REALITY、xtls-rprx-vision 和 chrome 指纹，地址与端口以生成文件为准。修改服务器端口后，要同步修改客户端或重新导入。</p>
      <p>Karing「我的配置」中分组的铅笔按钮进入的是分组设置，未必能看到单个节点的端口。应打开节点条目自身的编辑功能，具体入口以当前版本为准。</p>
      <Screenshot file="karing-tls.png" alt="Karing TLS 已开启，server_name 为 www.apple.com" caption="TLS 开启，server_name 与服务端的 REALITY 目标一致。" />
      <Screenshot file="karing-utls.png" alt="Karing uTLS 已开启，fingerprint 为 chrome" caption="uTLS 开启，指纹选择 chrome。" />
    </section>
    <section>
      <h2 id="node-troubleshoot" className="scroll-mt-8">超时是怎么排查的</h2>
      <p>本次服务 active、端口已监听，服务器内部代理访问外网也成功，但公网客户端一直超时。另一台外部主机探测同样超时，虚拟机抓包收不到对应的入站测试连接。Azure 安全组截图显示只有 SSH 22 的允许规则。</p>
      <p>将节点改为 44444，并在 Azure 添加入站允许规则后，Mac 独立客户端重复代理请求成功。随后又定位到 Karing 的 REALITY 握手兼容问题，按上文迁移到 sing-box 后，手机已有认证通过的请求。之后直接用 IP 访问的页面显示服务器出口，域名访问随后恢复，用户最终确认可正常使用。后续异常疑似 DNS 或缓存相关，具体设置未经过单独对照验证。这说明服务运行状态和公网可达性都要检查。</p>
      <Command title="Mac 检查公网端口" value={commands.test} />
      <p>端口测试通过后，连接节点再访问外网，并核对出口 IP 是否是自己的服务器。仅有端口连通结果不足以完成验收。</p>
      <Command title="服务器查看日志" value={commands.logs} />
      <Screenshot file="karing-success.png" alt="Karing 的 Azure 新加坡 REALITY 节点测速显示绿色 91 ms" caption="用户最终确认可正常使用，本次截图显示 91 ms。截图中的“新加坡”为节点命名错误，实际为马来西亚柔佛州的 Azure Southeast Asia 3 节点。" />
    </section>
    <section>
      <h2 id="node-maintain" className="scroll-mt-8">以后怎么维护</h2>
      <p>最终服务名为 sing-box，已设置开机启动与异常重启。修改配置后先执行上面的配置检查，再重启。</p>
      <Command title="重启、停止与恢复服务" value={commands.maintenance} />
    </section>
    <section>
      <h2 id="games" className="scroll-mt-8">小产品实验室小游戏</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">{games.map(game => <a key={game.slug} href={game.href} className="rounded-2xl border border-slate-200 bg-white p-5 !text-inherit !no-underline"><img src={game.logo} alt="" width={56} height={56} className="size-14 rounded-xl" /><h3>{game.title}</h3><p className="text-sm">{game.description}</p></a>)}</div>
    </section>
  </div>;
}
