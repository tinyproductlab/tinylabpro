import { ResourceActions } from '@/app/mac-windows/resource-actions';
import kits from './kits.json';
export function QuickInstall() { return <section id="oneclick" className="scroll-mt-6 space-y-5 rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6">
 <h2 className="text-2xl font-bold">不想手配 全新服务器一键部署</h2>
 <p>这是一条独立路线：Ubuntu 24.04 全新服务器使用，自动识别 amd64 和 arm64。会配置 frp、IP HTTPS、服务器开机自启和证书续期，不需要购买域名。已经按上文部署过的服务器不要重复运行；两条路线选一条。</p>
 <ResourceActions label="下载 frp 与 HTTPS 一键服务器部署包" value="/downloads/frp-https-kit.zip" link />
 <details><summary className="cursor-pointer py-2 font-semibold">核对部署包 SHA256</summary><ResourceActions label="部署包 SHA256" value={kits['frp-https-kit.zip'].sha256} /></details>
 <h3 className="text-xl font-bold">1 先在云防火墙放行</h3><p>保留 SSH 管理端口，放行 TCP 80、443、7890。无需开放公网 18081，脚本会限制为服务器本机访问。若 UFW 已开启，也要放行这三个端口，不要为了本教程才运行 ufw enable。</p>
 <ResourceActions label="UFW 已开启时 在服务器执行" value={'sudo ufw allow 80/tcp\nsudo ufw allow 443/tcp\nsudo ufw allow 7890/tcp'} />
 <h3 className="text-xl font-bold">2 下载 解压 上传整个文件夹</h3><p>解压 ZIP 后得到 frp-https-kit 文件夹；里面的 templates 也要一起上传，不能只传 install.sh。Windows 在该文件夹的上一层地址栏输入 powershell；修改下面的私钥路径、SSH 用户名和服务器 IP，然后运行两条命令。示例 ubuntu、203.0.113.10 必须换成自己的。</p>
 <ResourceActions label="Windows 本机 PowerShell 上传并登录" value={'scp -i "C:\\你的密钥目录\\server.pem" -r .\\frp-https-kit ubuntu@203.0.113.10:~/\nssh -i "C:\\你的密钥目录\\server.pem" ubuntu@203.0.113.10'} />
 <ResourceActions label="Mac 本机终端 上传并登录" value={'chmod 600 ~/.ssh/server.pem\nscp -i ~/.ssh/server.pem -r ./frp-https-kit ubuntu@203.0.113.10:~/\nssh -i ~/.ssh/server.pem ubuntu@203.0.113.10'} />
 <h3 className="text-xl font-bold">3 在服务器运行安装</h3><ResourceActions label="SSH 登录后 在服务器执行" value="sudo bash ~/frp-https-kit/install.sh" />
 <p>按提示输入自己的公网 IPv4、控制端口和映射端口；默认 7890 和 18081。Token 留空自动生成，输入时不显示字符是正常现象。确认端口放行，阅读证书订户协议，自行同意后输入 yes。申请证书免费，无需绑卡；云服务器和流量仍按自己的套餐收费。</p>
 <p>脚本会检查端口占用和已有配置，下载 frp 并核对官方 SHA256，建立常驻服务，申请约 6 天有效的 IP 证书，并配置每天两次续期检查。遇到“已有部署”或安装中途失败，先保留报错，不要删配置后反复重跑。</p>
 <h3 className="text-xl font-bold">4 把生成的客户端配置取回本机</h3>
 <p>脚本结束会显示 frpc-client-日期时间.toml 的实际文件路径。先记下文件名，输入 exit 退出 SSH，再在本机下载它；下面的日期只是示例，要换成刚输出的文件名。</p>
 <ResourceActions label="Windows 本机取回生成的配置" value={'scp -i "C:\\你的密钥目录\\server.pem" ubuntu@203.0.113.10:~/frpc-client-20261123-120000.toml .\\frpc.toml'} />
 <p>把配置放到本机 frpc.exe 或 frpc 程序旁，启动本地 8081 网页，再按上方 Windows/Mac 客户端步骤启动 frpc。默认 localIP 是 127.0.0.1、localPort 是 8081，按自己的内网服务修改。配置含 Token，不要公开上传。</p>
 <h3 className="text-xl font-bold">5 手机验证和日常检查</h3><p>手机关闭 Wi-Fi，访问 https://自己的服务器公网IP，不加 :18081。如果客户端还没启动，HTTPS 返回 502 可能只是没有连上内网页面。浏览器不能出现证书警告。</p>
 <ResourceActions label="脚本路线 服务器状态和续期日志" value={'sudo systemctl status frps frp-https --no-pager\nsudo systemctl list-timers frp-ip-cert-renew.timer\nsudo journalctl -u frp-ip-cert-renew.service -n 50 --no-pager'} />
 <p>脚本路线使用独立 Certbot 和 frp-ip-cert-renew.timer，不是手工域名路线的 certbot.timer。不要混用命令。包内 README 写明完整检查和故障处理，bind-domain.sh 用于在这个脚本部署完成后追加自己的域名。</p>
 <h3 className="text-xl font-bold">Windows 临时隧道 双击启动包</h3>
 <ResourceActions label="下载 cloudflared Windows 双击启动说明包" value="/downloads/cloudflare-tunnel-windows-kit.zip" link />
 <p>先安装 cloudflared，并确保 http://127.0.0.1:8081 能打开。解压后双击“ 双击启动临时隧道.cmd ”，窗口显示临时 HTTPS 地址。它不替你安装程序、不替你启动网页，也不会生成固定域名；关闭窗口隧道就停止。</p>
 </section>; }
