'use client';
import { useState } from 'react';
import { ResourceActions } from '@/app/mac-windows/resource-actions';
export function ConfigBuilder() {
 const [host,setHost]=useState('');const [token,setToken]=useState('');
 const [control,setControl]=useState('7890');const [local,setLocal]=useState('8081');const [remote,setRemote]=useState('18081');
 const validPort=(s:string)=>/^\d+$/.test(s)&&Number(s)>0&&Number(s)<=65535;
 const validHost=/^(?:[a-zA-Z0-9](?:[a-zA-Z0-9.-]*[a-zA-Z0-9])?)$/.test(host);
 const validToken=/^[a-zA-Z0-9]{32,}$/.test(token);
 const valid=validHost&&validToken&&[control,local,remote].every(validPort)&&Number(control)!==Number(remote)&&Number(control)>=1024&&Number(remote)>=1024;
 const input='mt-2 min-h-12 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-base';
 const fields=[['服务器公网 IP 或域名',host,setHost],['frp 控制端口',control,setControl],['本地网页端口',local,setLocal],['服务器映射端口',remote,setRemote]] as const;
 const server=`bindPort = ${Number(control)}\nproxyBindAddr = "0.0.0.0"\nauth.method = "token"\nauth.token = ${JSON.stringify(token)}`;
 const client=`serverAddr = ${JSON.stringify(host)}\nserverPort = ${Number(control)}\nauth.method = "token"\nauth.token = ${JSON.stringify(token)}\n\n[[proxies]]\nname = "web-local"\ntype = "tcp"\nlocalIP = "127.0.0.1"\nlocalPort = ${Number(local)}\nremotePort = ${Number(remote)}`;
 return <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6" id="config-builder">
 <h2 className="text-2xl font-bold">填参数 生成基础配置</h2><p>用于下方 frp 手工基础路线。填写后直接复制配置，不会上传或保存这些输入。只生成配置，不会自动连接或修改服务器。</p>
 <div className="grid min-w-0 gap-4 sm:grid-cols-2">{fields.map(([label,value,set])=><label key={label} className="min-w-0 font-medium">{label}<input className={input} value={value} onChange={e=>set(e.target.value.trim())} autoComplete="off" spellCheck={false} /></label>)}</div>
 <label className="mt-4 block font-medium">共享 Token<input className={input} value={token} onChange={e=>setToken(e.target.value.trim())} autoComplete="off" spellCheck={false} /></label>
 <button type="button" className="my-3 min-h-12 rounded-lg border border-blue-300 bg-white px-4 font-semibold" onClick={()=>{const bytes=crypto.getRandomValues(new Uint8Array(24));setToken(Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''));}}>生成随机 Token</button>
 <p className="text-sm">服务器地址不带 http://、路径或端口；Token 至少 32 位字母数字。本地端口填写 1–65535；控制与映射端口填写 1024–65535，且两者不能相同。不要使用与服务器已有服务冲突的端口。旧部署已有 Token 时填写原值，不要只改一端。</p>
 {valid ? <div className="mt-4 space-y-5"><ResourceActions label="服务端 frps.toml 放在云服务器" value={server} /><ResourceActions label="客户端 frpc.toml 放在本机" value={client} /><p className="font-medium">这里生成的是 HTTP 基础入口。完成下方 HTTPS 步骤后，服务端 proxyBindAddr 改为 127.0.0.1；客户端无需把映射端口改成 443。</p></div> : <p role="status" className="font-medium">填好服务器地址、端口和 Token 后，这里会显示可复制的两份配置。</p>}
 </section>;
}
