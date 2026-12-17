import type { Metadata } from 'next';
import { InfoPage } from '@/components/info-page';
import { CopyName } from '@/app/LXI/copy-name';
import { NodeGuide } from './node-guide';
import { AzureContents } from './contents';

export const metadata: Metadata = {
  title: 'Azure 节点搭建与云服务器工具箱',
  description: 'Azure VLESS REALITY 节点搭建、TCP 44444 放行与客户端排错图文教程，配安全加固、流量保护、网络检测脚本和 Mac、Windows 使用说明。',
  alternates: { canonical: '/Azure' },
};
const base = '/downloads/azure-toolkit';
const scripts = [
  { id: 'security', n: '01', name: '安全加固', file: '01-security.py', zip: 'azure-security.zip', text: 'SSH 改端口、禁用密码登录、安装 fail2ban、开启 UFW。保留旧窗口，新端口登录后确认；5 分钟未确认会尝试自动回退。' },
  { id: 'traffic', n: '02', name: '流量保护', file: '02-traffic-guard.py', zip: 'azure-traffic-guard.zip', text: '每分钟统计指定网卡出站流量，到阈值记录、关机或请求 Azure 释放计算资源。默认不执行自动动作，核对后手动启用。' },
  { id: 'network', n: '03', name: '网络检测', file: '03-network-report.py', zip: 'azure-network-report.zip', text: '出口地区、下载上传、回程路由、IP 信誉线索与流媒体网页可达性，一次生成本地报告。无需 sudo，不修改网络。' },
];
function Command({ title, value }: { title: string; value: string }) {
  return <div className="my-5 min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><span className="font-semibold">{title}</span><CopyName name={value} label={`复制${title}`} /></div>
    <pre className="max-w-full overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm leading-7 text-slate-100"><code>{value}</code></pre>
  </div>;
}
const parameters = [
  ['运行系统', 'Ubuntu 24.04 LTS', '在云服务器执行 cat /etc/os-release；本版加固、流量保护安装器不支持其他系统。'],
  ['SSH 用户名', 'azureuser', '创建 VM 时设的 Linux 用户名，如 ubuntu；不是邮箱，也不默认是 root。'],
  ['公网 IP', '203.0.113.10', '去云控制台查自己的公网 IP。本文地址仅供演示，不能连接。'],
  ['本机私钥', '~/.ssh/server_key.pem', '填自己的私钥路径，只保留在本机，不上传网页或分享包。'],
  ['旧 SSH / 新 SSH', '22 → 22022 / TCP', '先在 Azure 安全组允许新端口，再改服务器；22022 可换空闲高位端口。'],
  ['业务端口', '44444 / TCP', '节点仍用 44444，与 SSH 分开。网站 80/443、UDP 业务按需另放行。'],
  ['外网网卡', 'eth0', '在服务器执行 ip route get 1.1.1.1，看 dev 后的名字，可能是 ens3 等。'],
  ['限额 / 预留', '100 GB / 5 GB', '都是示例，不代表 Azure 免费额度。示例在出站 95 GB 时触发。'],
  ['当前周期已用', '0 GB（必须核实）', '手动填已有出站量；只有确认尚未使用时才填 0。'],
  ['周期 / 时区', '每月 1 日 / UTC', '按自己的周期填写，起始日支持 1–28；不自动读取云账单。'],
  ['回程目标', '本次 SSH 来源 IP', '默认从 SSH_CONNECTION 取得；经过跳板时可用 --return-ip 指定自己的公网 IP。'],
];

export default function AzureToolkitPage() {
  return <InfoPage title="Azure 节点搭建与云服务器工具箱" intro="节点搭建、44444 端口放行、客户端排错，以及安全加固、流量保护和网络检测，集中在这一页。" backHref="/share" backLabel="返回好物分享" sidebar={<AzureContents />}>
    <section id="resources" className="scroll-mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6">
      <p className="!mt-0 text-sm font-semibold text-blue-700">小产品实验室 · 2026.11.20 · v1</p>
      <h2 className="!mt-2">节点教程与脚本下载</h2>
      <p>适用 Ubuntu 24.04 LTS 云服务器。Mac 和 Windows 电脑负责下载、上传与 SSH 登录；脚本在服务器里运行。资料包含说明、二维码和校验文件，不含任何个人 IP、私钥或节点凭证。</p>
      <div className="flex flex-wrap gap-3">
        <a href="/downloads/azure-vless-reality-guide.zip" download className="inline-block rounded-xl bg-blue-600 px-5 py-3 font-semibold !text-white !no-underline">下载节点部署资料包</a>
        <a href={`${base}/azure-toolkit.zip`} download className="inline-block rounded-xl bg-blue-600 px-5 py-3 font-semibold !text-white !no-underline">下载运维三件套 ZIP</a>
        <a href={`${base}/README.md`} download className="inline-block rounded-xl border border-blue-300 bg-white px-5 py-3 font-semibold !no-underline">下载完整使用说明</a>
      </div>
      <p className="!mb-0 text-sm"><a href={`${base}/SHA256SUMS.txt`}>查看 SHA256 校验值</a> · 不想全下？下面可按需下载单个脚本包。</p>
    </section>
    <div className="grid gap-4 sm:grid-cols-3">
      {scripts.map(s => <article key={s.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5">
        <span className="text-sm font-bold text-blue-600">{s.n}</span><h2 className="!mt-2 !text-xl">{s.name}</h2><p className="text-sm leading-7">{s.text}</p>
        <a href={`${base}/${s.zip}`} download className="block rounded-lg bg-slate-900 px-3 py-2 text-center text-sm font-semibold !text-white !no-underline">下载此脚本包</a>
        <div className="mt-3 flex flex-wrap gap-3 text-sm"><a href={`#${s.id}`}>查看步骤</a><a href={`${base}/${s.file}`} download>仅下载 .py</a></div>
      </article>)}
    </div>
    <section id="node" className="scroll-mt-24">
      <h2>节点搭建 · VLESS REALITY</h2>
      <p>完整部署步骤、TCP 44444 入站规则、Karing 客户端截图与故障排查记录如下。节点部署包与上方运维包分别下载，按需使用。</p>
      <NodeGuide />
    </section>
    <section id="parameters" className="scroll-mt-24">
      <h2>先填自己的参数</h2>
      <p>所有命令均为脱敏示例。用户名、IP、私钥路径、端口和网卡需按自己的机器替换。别把文档示例 IP 当成真实服务器。</p>
      <div className="max-w-full overflow-x-auto rounded-xl border border-slate-200"><table className="!m-0 min-w-[620px] text-left text-sm"><thead><tr><th>参数</th><th>本文示例</th><th>怎么填</th></tr></thead><tbody>{parameters.map(([name,value,note]) => <tr key={name}><td className="font-semibold">{name}</td><td>{value}</td><td>{note}</td></tr>)}</tbody></table></div>
      <p>修改 SSH 前先验证私钥能登录，备份重要数据，确认能使用云控制台的串口或恢复入口。脚本针对普通单网卡主机；定制 SSH 配置会拒绝自动迁移。</p>
    </section>
    <section id="upload" className="scroll-mt-24">
      <h2>第一步 · 下载后传到服务器</h2>
      <p>解压完整资料包，进入三个 .py 文件所在目录。只下单个包时，仅上传、运行对应脚本。在自己电脑运行下面一组命令，替换真实服务器信息。</p>
      <Command title="Mac 本地终端：上传与登录" value={'chmod 600 ~/.ssh/server_key.pem\nscp -i ~/.ssh/server_key.pem 01-security.py 02-traffic-guard.py 03-network-report.py azureuser@203.0.113.10:~/\nssh -i ~/.ssh/server_key.pem azureuser@203.0.113.10'} />
      <Command title="Windows 本地 PowerShell：上传与登录" value={'scp -i "$HOME\\.ssh\\server_key.pem" .\\01-security.py .\\02-traffic-guard.py .\\03-network-report.py azureuser@203.0.113.10:~/\nssh -i "$HOME\\.ssh\\server_key.pem" azureuser@203.0.113.10'} />
      <p>Windows 可在资源管理器“全部解压”，PowerShell 先进入解压目录。找不到 ssh/scp 时，在 Windows 可选功能安装 OpenSSH 客户端。下载 SHA256SUMS.txt 后，Mac 用 shasum -a 256 文件名，Windows 用 Get-FileHash 文件名 -Algorithm SHA256 核对相应条目。</p>
      <Command title="登录服务器后：检查环境" value={'cat /etc/os-release\npython3 --version\nip route get 1.1.1.1\nsudo ss -lntp'} />
      <Command title="服务器：缺少依赖时手动安装" value={'sudo apt-get update\nsudo apt-get install -y python3 curl mtr-tiny'} />
    </section>
    <section id="security" className="scroll-mt-24">
      <h2>编号 1 · 安全加固</h2>
      <p>SSH 改到 22022、禁密码、启用公钥，安装 fail2ban 和 UFW。保留已有 UFW 规则；本版只迁移默认 SSH 22，遇到显式 Port 或额外 Include 会退出。仅更换端口不能替代密钥与系统更新。</p>
      <ol>
        <li>在 Azure 虚拟机网络设置中给关联 NSG 添加<strong>入站规则</strong>：服务 Custom，目标端口 22022，TCP，允许；优先级选择未占用的值，如 1000。源建议限制为自己的管理 IP，源端口 *。子网另有关联 NSG 时也需允许。旧 22 暂时保留。</li>
        <li>已有节点使用的 <strong>44444/TCP</strong> 继续放行；网站、UDP 等其他业务按实际加入，不把业务端口改成 SSH 端口。</li>
        <li>执行 plan 预览，再 apply 应用。下列命令在服务器执行。</li>
      </ol>
      <Command title="服务器：先预览（不修改）" value="sudo python3 ~/01-security.py plan --user azureuser --server-ip 203.0.113.10 --ssh-port 22022 --allow-tcp 44444" />
      <Command title="服务器：应用加固" value="sudo python3 ~/01-security.py apply --user azureuser --server-ip 203.0.113.10 --ssh-port 22022 --allow-tcp 44444" />
      <p>多个业务端口可重复加 --allow-tcp 或 --allow-udp，例如 --allow-tcp 443。应用后保留当前窗口，<strong>5 分钟内在电脑另开终端</strong>，从新端口登录：</p>
      <Command title="Mac 本地新窗口：连新端口" value="ssh -i ~/.ssh/server_key.pem -p 22022 azureuser@203.0.113.10" />
      <Command title="Windows 本地新窗口：连新端口" value={'ssh -i "$HOME\\.ssh\\server_key.pem" -p 22022 azureuser@203.0.113.10'} />
      <Command title="新端口 SSH 会话中：确认并检查" value={'sudo --preserve-env=SSH_CONNECTION python3 /usr/local/lib/tinylab-cloud/01-security.py confirm\nsudo ss -lntp\nsudo ufw status numbered\nsudo fail2ban-client status sshd'} />
      <p>确认前新旧端口同时监听，确认后取消回退并关闭脚本的旧监听。检查成功后再从云安全组移除旧 22 规则。原有宽泛 UFW 规则仍需自行审查。</p>
      <p>未确认会在 5 分钟后尝试恢复原 SSH 与防火墙配置，安装的软件保留。期间不要重启机器。备份在 /var/lib/tinylab-hardening；自动回退不能替代云控制台恢复通道。</p>
      <Command title="服务器：查看状态 / 待确认时手动回退" value={'sudo python3 /usr/local/lib/tinylab-cloud/01-security.py status\n# 仅待确认阶段可回退\nsudo python3 /usr/local/lib/tinylab-cloud/01-security.py rollback'} />
    </section>
    <section id="traffic" className="scroll-mt-24">
      <h2>编号 2 · 流量保护</h2>
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4"><p className="!m-0"><strong>它不是账单上限，不能保证不扣费。</strong>系统内关机在 Azure 仍可能收计算费；释放计算资源后，磁盘、公网 IP、快照等仍可能计费。限额请按自己的套餐设置，示例 100 GB 不代表免费额度。</p></div>
      <p>每分钟统计指定单网卡出站字节，达到“限额−预留”触发。网卡统计与 Azure 可计费流量不等价，也不含其他资源。周期已用量需要人工填写；跨月采样增量计入新周期，重启可能丢失最后一个采样间隔的流量。请预留足够余量、检查日志，并同时设置 Azure 成本预算告警。</p>
      <ul><li><strong>alert</strong>：只输出日志，不关机、不推送。</li><li><strong>shutdown</strong>：系统关机，仍可能计计算费。</li><li><strong>azure-deallocate</strong>：请求 Azure 释放当前 VM 的计算资源，需先配置托管身份与 VM 范围的释放权限。</li></ul>
      <p>先安装观察，默认不执行自动动作。把 eth0、100、5、0、周期与时区改成自己的值。0 仅在确认当前周期尚未使用时填写：</p>
      <Command title="服务器：安装并演练（不执行释放）" value={'sudo python3 ~/02-traffic-guard.py install --interface eth0 --limit-gb 100 --reserve-gb 5 --initial-used-gb 0 --cycle-day 1 --timezone UTC --action azure-deallocate\nsudo python3 /usr/local/lib/tinylab-cloud/02-traffic-guard.py check --dry-run'} />
      <p>Azure 模式需在当前 VM 的“标识”启用系统分配托管身份，并在<strong>这台 VM 资源范围</strong>授权读 VM 与 deallocate 权限，例如 Virtual Machine Contributor 角色；不要直接在订阅全局授权。预检查只验证读取权限，释放操作仍可能因权限失败，详情见包内说明。</p>
      <Command title="核对阈值与权限后：启用自动动作" value={'sudo python3 /usr/local/lib/tinylab-cloud/02-traffic-guard.py arm\nsudo python3 /usr/local/lib/tinylab-cloud/02-traffic-guard.py status'} />
      <p>累计已超阈值时，启用后的下一轮就会执行动作。Azure 返回接受请求后，还需到门户核对“已停止（已解除分配）”。如只想记录，安装时选 --action alert；普通关机选 --action shutdown，计费区别见上方。</p>
      <Command title="暂停自动动作与查看日志" value={'sudo python3 /usr/local/lib/tinylab-cloud/02-traffic-guard.py disarm\nsudo systemctl status tinylab-traffic.timer --no-pager\nsudo journalctl -u tinylab-traffic.service -n 50 --no-pager'} />
      <p>配置在 /var/lib/tinylab-traffic/config.json，统计在同目录 state.json。修改前 disarm，修改后演练再 arm。不要删除统计文件或重复安装来清零；状态丢失会报错。停用检查用 sudo systemctl disable --now tinylab-traffic.timer。预算告警不会自动停止资源，成本数据也有延迟。</p>
    </section>
    <section id="network" className="scroll-mt-24">
      <h2>编号 3 · 网络检测</h2>
      <p>在服务器运行，无需 sudo，不修改网络。默认约下载 20 MB、上传 5 MB，加少量网页与 IP 查询流量。报告保存到自己指定的新文件夹，重复运行需换目录名。</p>
      <Command title="服务器：一键生成报告" value="python3 ~/03-network-report.py --output ~/cloud-report" />
      <Command title="小流量测试：下载 5 MB / 上传 1 MB" value="python3 ~/03-network-report.py --output ~/cloud-report-small --download-mb 5 --upload-mb 1 --skip-route" />
      <Command title="指定回程目标（换成自己的公网 IP）" value="python3 ~/03-network-report.py --output ~/cloud-report-route --return-ip 198.51.100.20" />
      <ul>
        <li><strong>出口 / 速度：</strong>ipinfo 地区信息、Cloudflare 小样本测速。机房地区可能与 IP 库有差别；服务器到测速源的速度不等于手机实际速度。</li>
        <li><strong>回程：</strong>mtr 或 traceroute 从服务器探测到你的公网 IP。跳板登录可手动指定；工具缺失、超时会标明，中间跳不回应不等于业务丢包。</li>
        <li><strong>IP 信誉：</strong>SpamCop 黑名单线索；可选 ABUSEIPDB_API_KEY 查询举报数据，不配置会标明。没有记录不等于绝对纯净，不要求购买接口。</li>
        <li><strong>流媒体：</strong>Netflix、Disney+、YouTube Premium 网页可达性。HTTP 200 不等于解锁或能播放，仍需用自己有权限的账号实测；脚本不登录、不付费。</li>
      </ul>
      <p>报告为 report.md 与 report.json，含真实 IP 和路由，分享前脱敏。检测会绕过环境 HTTP 代理，但系统透明路由仍会影响出口。</p>
      <Command title="Mac 本地：取回报告（SSH 已改 22022）" value="scp -i ~/.ssh/server_key.pem -P 22022 -r azureuser@203.0.113.10:~/cloud-report ./" />
      <Command title="Windows 本地：取回报告" value={'scp -i "$HOME\\.ssh\\server_key.pem" -P 22022 -r azureuser@203.0.113.10:~/cloud-report ./'} />
    </section>
    <section>
      <h2 id="references" className="scroll-mt-8">验证范围与官方资料</h2>
      <p>网络脚本已在 Ubuntu 24.04 服务器完成 5 MB 下载、1 MB 上传的只读实测并生成报告。另完成 Python 语法、命令帮助与 18 项离线安全回归测试，涵盖流量累计、重启、跨周期、时间倒退、缺失状态、演练不执行动作及 HTTP 失败。没有在读者服务器执行实际改端口、关机或释放；离线测试不等于全平台实机认证。完整维护与恢复说明见资料包 README。</p>
      <ul>
        <li><a href="https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing" target="_blank" rel="noreferrer">Azure：虚拟机状态与计费</a></li>
        <li><a href="https://learn.microsoft.com/en-us/rest/api/compute/virtual-machines/deallocate" target="_blank" rel="noreferrer">Azure：释放计算资源 API</a></li>
        <li><a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets" target="_blank" rel="noreferrer">Azure：成本预算与告警</a></li>
        <li><a href="https://github.com/cloudflare/speedtest" target="_blank" rel="noreferrer">Cloudflare 测速工具</a> · <a href="https://docs.abuseipdb.com/" target="_blank" rel="noreferrer">AbuseIPDB 接口</a> · <a href="https://www.spamcop.net/bl.shtml" target="_blank" rel="noreferrer">SpamCop 名单</a></li>
      </ul>
      <p>接着看：<a href="/azure-free">微软云开通图文教程</a> · <a href="#node">回到节点搭建与 44444 端口配置</a> · <a href="/share">更多好物与小游戏</a></p>
    </section>
  </InfoPage>;
}
