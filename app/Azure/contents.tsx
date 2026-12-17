'use client';

import { useEffect, useState } from 'react';

const entries = [
  { id: 'resources', label: '下载资料包' },
  { id: 'node', label: '节点搭建 · VLESS REALITY' },
  { id: 'node-overview', label: '本次实测', child: true },
  { id: 'node-prepare', label: '服务器信息', child: true },
  { id: 'node-install', label: '安装 Xray', child: true },
  { id: 'node-configure', label: '生成节点配置', child: true },
  { id: 'node-karing', label: 'Karing 兼容性修复', child: true },
  { id: 'node-port', label: '放行 TCP 44444', child: true },
  { id: 'node-import', label: '导入客户端', child: true },
  { id: 'node-troubleshoot', label: '超时排查与 DNS', child: true },
  { id: 'node-maintain', label: '节点维护', child: true },
  { id: 'games', label: '实验室小游戏', child: true },
  { id: 'parameters', label: '运维参数说明' },
  { id: 'upload', label: 'Mac / Windows 上传' },
  { id: 'security', label: '安全加固脚本' },
  { id: 'traffic', label: '流量保护脚本' },
  { id: 'network', label: '网络检测脚本' },
  { id: 'references', label: '验证范围与官方资料' },
];

export function AzureContents() {
  const [active, setActive] = useState('resources');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = entries[0].id;
      for (const entry of entries) {
        const element = document.getElementById(entry.id);
        if (element && element.getBoundingClientRect().top <= 140) current = entry.id;
      }
      setActive(current);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  function links(mobile = false) {
    return <nav aria-label={mobile ? '手机页面目录' : '侧边页面目录'} className="max-h-[70vh] overflow-y-auto overscroll-contain p-2 lg:max-h-[calc(100dvh-10rem)]">
      {entries.map(entry => <a key={entry.id} href={`#${entry.id}`} aria-current={active === entry.id ? 'location' : undefined}
        onClick={event => { setActive(entry.id); if (mobile) event.currentTarget.closest('details')?.removeAttribute('open'); }}
        className={`block rounded-lg py-2 text-sm leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${entry.child ? 'pl-6 pr-3' : 'px-3 font-semibold'} ${active === entry.id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}>
        {entry.label}
      </a>)}
    </nav>;
  }

  return <>
    <div className="hidden rounded-2xl border border-slate-200 bg-white lg:block">
      <p className="border-b border-slate-100 px-5 py-4 text-sm font-bold text-slate-950">本页目录</p>
      {links()}
    </div>
    <details className="rounded-xl border border-slate-200 bg-white lg:hidden">
      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-800">本页目录 · 点击展开</summary>
      {links(true)}
    </details>
  </>;
}
