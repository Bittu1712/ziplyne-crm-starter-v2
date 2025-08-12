'use client';

import { useState } from 'react';

export default function Login() {
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pw })
    });
    if (res.ok) {
      window.location.href = '/';
    } else {
      setMsg('Wrong password');
    }
  }

  return (
    <div className="max-w-sm mx-auto card">
      <h2 className="text-lg font-semibold mb-3">Enter password</h2>
      <form onSubmit={submit} className="space-y-3">
        <input className="input" type="password" placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)} />
        <button className="btn w-full" type="submit">Unlock</button>
      </form>
      {msg && <div className="text-sm text-red-400 mt-2">{msg}</div>}
      <p className="text-xs text-zinc-400 mt-3">Set <code>BASIC_PASSWORD</code> in your Vercel env. Webhooks (/api) stay open.</p>
    </div>
  );
}
