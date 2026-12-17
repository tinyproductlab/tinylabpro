'use client';

import { useRef, useState } from 'react';

export function ResourceActions({ label, value, link = false }: { label: string; value: string; link?: boolean }) {
  const [status, setStatus] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link && value.startsWith('/') ? new URL(value, window.location.origin).href : value);
      setStatus('已复制');
    } catch {
      setStatus('请在下方选中并复制');
      requestAnimationFrame(() => {
        field.current?.focus();
        field.current?.select();
      });
    }
  }

  return <div className="my-3 min-w-0">
    <div className="flex flex-wrap items-center gap-3">
      {link ? <a href={value} className="font-semibold">{label}</a> : <span className="font-semibold">{label}</span>}
      <button type="button" onClick={copy} aria-label={`复制${label}`} className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600">复制</button>
      <span role="status" className="text-sm text-slate-600">{status}</span>
    </div>
    {!link && <code className="mt-2 block whitespace-pre-wrap break-all rounded-lg bg-slate-100 p-3 text-sm leading-6">{value}</code>}
    {status === '请在下方选中并复制' && <textarea ref={field} readOnly value={value} aria-label={`${label}手动复制`} className="mt-2 w-full rounded-lg border p-3 text-sm" />}
  </div>;
}
