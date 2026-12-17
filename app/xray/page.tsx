import type { Metadata } from 'next';
import { InfoPage } from '@/components/info-page';
import { CommandBlock } from '@/app/subs/command-block';

const title = 'alwaysdata 节点搭建';
const description = '在 alwaysdata 配置 Xray 的 VLESS + WebSocket 和 VLESS + XHTTP 两种 HTTPS 入口。';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/xray' },
};

const transports = [
  { name: 'WebSocket', network: 'ws', path: '/vless-ws', settings: { wsSettings: { path: '/vless-ws' } } },
  { name: 'XHTTP', network: 'xhttp', path: '/vless-xhttp', settings: { xhttpSettings: { path: '/vless-xhttp', mode: 'packet-up' } } },
];

function config(transport: typeof transports[number]) {
  return JSON.stringify({
    inbounds: [{
      listen: '::',
      port: 'env:PORT',
      protocol: 'vless',
      settings: { clients: [{ id: 'REPLACE_WITH_YOUR_UUID' }], decryption: 'none' },
      streamSettings: { network: transport.network, ...transport.settings },
    }],
    outbounds: [{ protocol: 'freedom' }, { protocol: 'blackhole', tag: 'blocked' }],
    routing: {
      domainStrategy: 'IPOnDemand',
      rules: [{
        ip: ['geoip:private'],
        outboundTag: 'blocked',
      }],
    },
  }, null, 2);
}

export default function XrayGuidePage() {
  return (
    <InfoPage title={title} intro={description} backHref="/share" backLabel="返回好物分享">
      <p>下面以 <code>YOURACCOUNT.alwaysdata.net</code> 为例。部署时换成你自己的域名、主目录和 UUID。可以先搭 WS，再按同样的方式加 XHTTP。</p>

      <section className="space-y-4">
        <h2>准备 Xray 和 UUID</h2>
        <p>用 SSH 登录，在终端运行 <code>uname -m</code> 查看架构。下面以 Linux x86_64 为例，从 <a href="https://github.com/XTLS/Xray-core/releases">Xray 官方 Releases</a> 选取 Linux 64 位包。本次测试使用的是 Xray 26.11.9。</p>
        <CommandBlock label="在服务器上运行" code={`mkdir -p ~/xray-node
cd ~/xray-node
curl -fL https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-64.zip -o xray.zip
unzip -n xray.zip xray geoip.dat
./xray version
./xray uuid`} />
        <p>每条入口运行一次 UUID 生成命令，分别保存输出。UUID 相当于节点密码，配置和导入链接里的值要一一对应。</p>
      </section>

      <section className="space-y-4">
        <h2>写入两套配置</h2>
        <p>把下面的内容分别存到 <code>~/xray-node/ws.json</code> 和 <code>~/xray-node/xhttp.json</code>，替换各自的 UUID。把二进制和 <code>geoip.dat</code> 放在同一目录。<code>PORT</code> 由站点面板提供，外部客户端使用的 HTTPS 端口是 443。</p>
        {transports.map(transport => <CommandBlock key={transport.network} label={transport.network + '.json'} code={config(transport)} />)}
      </section>

      <section className="space-y-4">
        <h2>在 alwaysdata 创建 User program 站点</h2>
        <p>进入 <strong>Web → Sites → Add a site</strong>。站点类型选 <strong>User program</strong>。按下面的值创建两个子路径站点。将 <code>/home/YOURACCOUNT</code> 换成面板显示的主目录。工作目录填 <code>xray-node/</code>，路径转发保留原路径。</p>
        {transports.map(transport => (
          <div key={transport.network} className="space-y-3">
            <h3 className="font-bold">{transport.name} 站点</h3>
            <p>地址填 <code>{'YOURACCOUNT.alwaysdata.net' + transport.path}</code>。</p>
            <CommandBlock label="填写到站点的 Command 字段" code={`/home/YOURACCOUNT/xray-node/xray run -c /home/YOURACCOUNT/xray-node/${transport.network}.json`} />
          </div>
        ))}
        <p>保存后，alwaysdata 的前端处理公网 HTTPS，再把请求转给 Xray。配置表里的路径应和客户端使用的路径一致。项目的启动方式见 <a href="https://help.alwaysdata.com/en/docs/web-hosting/sites/http-servers/user-program/">User program 文档</a>和 <a href="https://help.alwaysdata.com/en/docs/web-hosting/sites/http-stack/">HTTP 反向代理文档</a>。</p>
      </section>

      <section className="space-y-4">
        <h2>导入客户端并验证</h2>
        <p>协议选 VLESS，地址和 SNI 填你的域名，端口填 443，开启 TLS，使用对应的 UUID。按下面列出的传输方式和路径填写，XHTTP 客户端需要支持 <code>packet-up</code>。</p>
        <ul>
          <li><strong>WS</strong> 选择 WebSocket，路径填 <code>/vless-ws</code>。</li>
          <li><strong>XHTTP</strong> 选择 XHTTP，路径填 <code>/vless-xhttp</code>，模式选 <code>packet-up</code>。</li>
        </ul>
        <p>本次公网探测中，WS 握手返回 <code>101</code>，普通 HTTP 请求到达 XHTTP 后返回 <code>400</code>。这两种响应只能说明对应入口已接到请求。端到端是否可用，要在客户端连接后实际打开一个测试网页。</p>
      </section>

      <section className="space-y-4">
        <h2>常见报错</h2>
        <ul>
          <li><strong>502 Bad Gateway</strong> 在站点的 Logs 查看启动失败信息。改过账号名时，重点检查 Command 是否还指向旧的 <code>/home/</code> 目录。</li>
          <li><strong>404 Site not found</strong> 核对面板站点地址、客户端域名和路径，确认没有启用去掉路径前缀的设置。</li>
          <li><strong>入口有响应但客户端失败</strong> 核对 UUID、TLS、SNI 和路径。XHTTP 再确认客户端是否支持对应模式。</li>
        </ul>
      </section>
    </InfoPage>
  );
}
