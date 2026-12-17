'use client';

import { useState } from 'react';

export function CommandBlock({ label, code }: { label: string; code: string }) {
  const [message, setMessage] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setMessage('已复制');
    } catch {
      setMessage('请选中下方文字手动复制');
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 px-4 py-2">
        <span className="text-sm font-medium">{label}</span>
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-slate-500 px-3 py-1 text-sm font-medium text-white hover:bg-slate-800"
        >
          复制
        </button>
      </div>
      <pre className="!m-0 overflow-x-auto !bg-transparent !p-4 text-sm !leading-6"><code className="!bg-transparent !p-0 !text-emerald-100">{code}</code></pre>
      {message && <p role="status" className="!m-0 border-t border-slate-700 px-4 py-2 text-sm !text-white">{message}</p>}
    </div>
  );
}
