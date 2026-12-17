# Azure 云服务器三件套 · 小产品实验室

下载与更新：https://tinylabpro.com/Azure
版本：2026-11-20 / v1。Python 3 标准库实现，无付费接口必需项，无自动上传报告。

## 先认识运行位置和参数

这三个脚本运行在自己的 **Ubuntu 24.04 LTS 云服务器**，不是 Mac/Windows 本机。
Mac 使用终端，Windows 使用 PowerShell 通过 SSH 登录。需要服务器已有 Python 3、systemd；安全/流量安装需 sudo。适用于普通单网卡 Ubuntu 主机；定制 SSH、多网卡、容器环境请先人工检查。

| 项目 | 本文示例 | 如何找到/怎么填写 |
| --- | --- | --- |
| 系统 | Ubuntu 24.04 LTS | 服务器执行 cat /etc/os-release；其他系统本版不做自动加固/保护安装 |
| SSH 用户名 | azureuser | 创建虚拟机时设置的 Linux 用户名，可能是 ubuntu 等；不是邮箱，不默认填 root |
| 公网 IP | 203.0.113.10 | 云控制台虚拟机的公网 IP；示例 IP 不能连接，必须换成自己的 |
| 私钥 | ~/.ssh/server_key.pem | Mac/Linux 示例；Windows 例 $HOME\.ssh\server_key.pem；私钥只留本机，不放网页/资料包 |
| 旧 SSH 端口 | 22/TCP | 默认登录端口；本版自动加固仅处理默认 SSH 配置 |
| 新 SSH 端口 | 22022/TCP | 自选未占用高位端口 1024–65535，先放行云安全组 |
| 业务端口 | 44444/TCP | 节点/网站等正在用的端口，按实际加入；不因为 SSH 改端口而改成 22022 |
| 外网网卡 | eth0 | 服务器执行 ip route get 1.1.1.1，找到 dev 后的名字，例如 eth0 或 ens3 |
| 出站限额 | 100 GB | 仅为演示数字；到自己的订阅查看剩余额度和计费规则，不能照抄当成免费额度 |
| 当前周期已用 | 0 GB | 必填基线：填已经消耗的出站流量；只有确认为零时才填 0 |
| 预留流量 | 5 GB | 100−5=95 GB 触发；需按峰值速度/检查间隔留足余量 |
| 周期起始日/时区 | 每月 1 日 / UTC | --cycle-day 支持 1–28；按自己的统计周期设置，不自动读取 Azure 账单 |
| 回程目标 | SSH 登录来源 IP | 可用 --return-ip 改成自己的公网 IP；跳板登录时默认可能是跳板 |

例子均已脱敏。请先备份重要数据并确认能用密钥登录，保留云控制台串口/恢复入口。

## 第一步：下载、核对、上传

在网页下载完整 ZIP，解压到本地。只下载单个脚本包时，仅上传、运行对应脚本；其余章节供参考。Windows 可用资源管理器“全部解压”。进入脚本所在文件夹后上传。

Mac 本地终端：
```sh
chmod 600 ~/.ssh/server_key.pem
scp -i ~/.ssh/server_key.pem 01-security.py 02-traffic-guard.py 03-network-report.py azureuser@203.0.113.10:~/
ssh -i ~/.ssh/server_key.pem azureuser@203.0.113.10
```

Windows 本地 PowerShell（先 cd 到解压文件夹；如未安装 OpenSSH 客户端，在 Windows 可选功能安装）：
```powershell
scp -i "$HOME\.ssh\server_key.pem" .\01-security.py .\02-traffic-guard.py .\03-network-report.py azureuser@203.0.113.10:~/
ssh -i "$HOME\.ssh\server_key.pem" azureuser@203.0.113.10
```

若当前 SSH 不是 22，scp 加 -P 端口、ssh 加 -p 端口；但本版加固脚本拒绝迁移已经自定义的 SSH Port。
Ubuntu 服务器确认依赖：
```sh
cat /etc/os-release
python3 --version
ip route get 1.1.1.1
sudo ss -lntp
```
缺少 Python/curl/路由工具时，手动安装：
```sh
sudo apt-get update
sudo apt-get install -y python3 curl mtr-tiny
```
下载页同时提供 SHA256SUMS.txt；Mac 用 shasum -a 256 文件名，Windows 用 Get-FileHash 文件名 -Algorithm SHA256，比对相应条目。校验值用于发现传输损坏，不替代可信来源验证。

## 编号 1：安全加固 01-security.py

### 做什么
禁用 SSH 密码与键盘交互登录，启用公钥；安装 fail2ban 与 UFW；更换 SSH 端口。会保留现有 UFW 允许规则，不执行防火墙重置。更改端口只能减少扫描噪声，不能替代密钥和更新。

只支持 Ubuntu 24.04 默认 SSH 配置；发现显式 Port 或额外 Include 会拒绝修改，避免误伤已有配置。需要目标用户 ~/.ssh/authorized_keys 中已有公钥。先从另一终端验证自己的私钥能登录，脚本不能验证你是否持有对应私钥。

### 操作顺序
1. Azure → 虚拟机 → 网络设置 → 所关联的网络安全组 → 添加入站规则。源按实际设定（建议管理 IP），源端口 *，目标端口 **22022**，服务 Custom，协议 TCP，操作允许，优先级选未占用的值（如 1000），名称 allow-ssh-22022。若有子网级 NSG 也需允许。旧 SSH 22 暂时保留。
2. 业务规则另留 **44444/TCP**，有 80/443 或 UDP 业务也分别放行；业务进程和客户端端口仍需一致。
3. 在服务器预览（plan 不改配置、不安装软件）：
```sh
sudo python3 ~/01-security.py plan --user azureuser --server-ip 203.0.113.10 --ssh-port 22022 --allow-tcp 44444
```
4. 检查无误应用；多个业务端口重复 --allow-tcp 或 --allow-udp，比如 --allow-tcp 443：
```sh
sudo python3 ~/01-security.py apply --user azureuser --server-ip 203.0.113.10 --ssh-port 22022 --allow-tcp 44444
```
5. 保留原 SSH 窗口，**5 分钟内**新开本地终端，连接新端口：
```sh
ssh -i ~/.ssh/server_key.pem -p 22022 azureuser@203.0.113.10
```
Windows 私钥参数改为 `-i "$HOME\.ssh\server_key.pem"`。在新端口会话的服务器里确认：
```sh
sudo --preserve-env=SSH_CONNECTION python3 /usr/local/lib/tinylab-cloud/01-security.py confirm
sudo ss -lntp
sudo ufw status numbered
sudo fail2ban-client status sshd
```
确认前新旧端口同时监听；确认后关闭脚本保留的旧监听。检查成功后可在 Azure NSG 删除旧 22 规则。系统中原有 UFW 宽泛允许规则仍需自行审查。

未确认会在 5 分钟后尝试恢复原 SSH 配置、防火墙规则和 fail2ban 运行状态，已安装软件保留。计时期间不要重启服务器。自动回退是尽力恢复，不能替代云控制台恢复通道。配置/备份目录 /var/lib/tinylab-hardening，状态：
```sh
sudo python3 /usr/local/lib/tinylab-cloud/01-security.py status
sudo journalctl -u tinylab-ssh-rollback.service --no-pager
```
待确认阶段手动回退：
```sh
sudo python3 /usr/local/lib/tinylab-cloud/01-security.py rollback
```
确认后不能用此命令回退；如要重新配置，先人工检查并归档原备份，脚本拒绝覆盖记录。

## 编号 2：流量保护 02-traffic-guard.py

### 它能做什么，以及计费边界
每分钟读取单个指定网卡的出站字节，累计保存到磁盘，达到“限额−预留量”时按配置动作。GB 为十进制 1,000,000,000 字节。入站也记录，但不参与触发。

**它不是账单上限，不能保证不扣费。** 本地网卡统计含内网流量，与 Azure 可计费出站不等价；不统计其他虚拟机或资源。初始基线必须人工填写，重启可能丢失上次采样到重启间的流量，网卡更换会拒绝继续统计。跨月采样全部增量算入新周期；时间倒退/状态缺失会报错，不静默清零。每分钟采样可能超出阈值，请留足余量，并检查日志。

三个动作：
- alert：只在日志输出 exceeded 状态，不关机、不发送推送。
- shutdown：系统内关机。**Azure 仍可能保持计算资源分配并计费**。
- azure-deallocate：通过 Azure 托管身份请求释放当前这台虚拟机的计算资源，适合需要停计算计费的情况。**磁盘、公网 IP、快照等资源仍可能收费**。返回已接受不代表异步释放已完成，须到门户核对“已停止（已解除分配）”。

还应设置 Azure 成本预算告警，但预算告警本身不自动停资源，成本数据存在延迟。阈值不是免费套餐承诺。

### 先观察，再启用
以下 100 GB、5 GB、0 GB 全是示例，改成自己的数值。服务器执行（默认未启用自动动作）：
```sh
sudo python3 ~/02-traffic-guard.py install --interface eth0 --limit-gb 100 --reserve-gb 5 --initial-used-gb 0 --cycle-day 1 --timezone UTC --action azure-deallocate
sudo python3 /usr/local/lib/tinylab-cloud/02-traffic-guard.py check --dry-run
```
Azure 模式启用前：在当前 VM 的“标识”启用系统分配托管身份；在**该 VM 资源范围**给该身份可读 VM 和执行 deallocate 的权限（可选择 Virtual Machine Contributor 角色，授权范围限当前 VM；不要在订阅全局授权）。权限可能需要等待生效。没有配置这些时 arm 会报错。预检查只验证读取权限，执行释放仍可能遇到 403，须检查日志与门户。

确认网卡、已用流量、触发阈值、周期、身份权限均正确，再启用：
```sh
sudo python3 /usr/local/lib/tinylab-cloud/02-traffic-guard.py arm
sudo python3 /usr/local/lib/tinylab-cloud/02-traffic-guard.py status
```
如果累计已超过阈值，启用后下一轮就会执行动作。需要使用普通系统关机时，安装命令用 --action shutdown；只记录则用 --action alert。可选 --fallback-shutdown 仅表示 Azure 释放失败后尝试系统关机，默认关闭，仍不保证停止计算计费。

### 管理与日志
```sh
sudo python3 /usr/local/lib/tinylab-cloud/02-traffic-guard.py disarm
sudo systemctl status tinylab-traffic.timer --no-pager
sudo journalctl -u tinylab-traffic.service -n 50 --no-pager
sudo journalctl -u tinylab-traffic.service -f
```
配置 /var/lib/tinylab-traffic/config.json（限额、预留量用字节）；统计 /var/lib/tinylab-traffic/state.json。不要删除 state 来“重置”，也不要重复安装覆盖真实已用量。改配置前先 disarm，修改后运行 check --dry-run，核对后再 arm。状态文件损坏需要人工恢复并核对流量。

停用定时检查：sudo systemctl disable --now tinylab-traffic.timer。保留配置与统计方便恢复；重开机器前先确认超过阈值的旧周期，否则下一轮可能再次停止。

## 编号 3：网络检测 03-network-report.py

不修改网络/防火墙，无需 sudo。默认约下载 20 MB、上传 5 MB，外加网页/IP 查询流量，会产生真实流量消耗；无付费 API 必需项。
```sh
python3 ~/03-network-report.py --output ~/cloud-report
```
cloud-report 必须是未存在的新目录；重复测试换目录名。
小流量测试、跳过路由：
```sh
python3 ~/03-network-report.py --output ~/cloud-report-small --download-mb 5 --upload-mb 1 --skip-route
```
手动指定回程到自己的公网 IP（198.51.100.20 是示例）：
```sh
python3 ~/03-network-report.py --output ~/cloud-report-route --return-ip 198.51.100.20
```
- 出口/地区：ipinfo，失败回退 ipify；地理数据库可能不等于机房实际地区。
- 速度：Cloudflare 的小样本下载、上传；结果是服务器到测试源速度，不是手机经过节点的全链路速度。
- 回程：服务器到目标的 mtr 或 traceroute；缺少工具、超时都明确标注，中间跳不响应不等于真实丢包。
- IP 信誉：SpamCop 黑名单线索；可选环境变量 ABUSEIPDB_API_KEY 查询举报分数，默认未配置。无记录不能证明 IP 绝对纯净。本工具不申请账号、不购买评分服务。
- 流媒体：Netflix、Disney+、YouTube Premium 的 HTTP 可达性，**不是自动解锁判定**。HTTP 200 不代表能播放，需用自己有权限的账号在客户端验证，工具不登录或付费。
- 检测主动绕过环境 HTTP 代理，测当前运行机器的出口；系统透明路由仍会影响结果。

报告位于指定目录 report.md 与 report.json，包含真实 IP/路由，分享前脱敏。取回 Mac/Windows 本地（SSH 改端口后示例）：
```sh
scp -i ~/.ssh/server_key.pem -P 22022 -r azureuser@203.0.113.10:~/cloud-report ./
```
Windows 私钥参数改为 `-i "$HOME\.ssh\server_key.pem"`。

## 验证范围

本版已在一台 Ubuntu 24.04 服务器完成 5 MB 下载、1 MB 上传的只读实测，成功生成 report.md 与 report.json。未执行需要账号的播放测试或付费评分接口。另通过 Python 语法检查、命令帮助检查和离线安全回归测试（计数增量、重启、跨周期、时间倒退、状态缺失、禁用/演练不关机、到阈值动作调用、HTTP 失败等）；没有在读者服务器执行实际改端口/关机/释放。不同云镜像需先验证恢复通道，不把离线测试等同全平台实机认证。

## 官方资料

- Azure 虚拟机状态与计费：https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing
- Azure 释放 API：https://learn.microsoft.com/en-us/rest/api/compute/virtual-machines/deallocate
- Azure 成本预算：https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets
- Cloudflare 测速：https://github.com/cloudflare/speedtest
- IP 举报接口：https://docs.abuseipdb.com/
- SpamCop：https://www.spamcop.net/bl.shtml

小产品实验室 Tiny Product Lab，分享实用软件、在线工具与上手教程。
https://tinylabpro.com · 扫描包内二维码关注公众号。
