'use client';

import { useEffect, useState } from 'react';
import { clsx } from 'clsx';

type Lead = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  company?: string | null;
  leadScore: number;
  scoreBand: 'Hot' | 'Warm' | 'Cold' | string;
  sourceType: string;
  sourceDetail?: string | null;
  interest?: string | null;
  owner?: string | null;
  status: string;
  landingPage?: string | null;
  lastSeenAt: string;
};

export default function Page() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [q, setQ] = useState('');
  const [band, setBand] = useState<'All' | 'Hot' | 'Warm' | 'Cold'>('All');
  const [status, setStatus] = useState<'All' | 'New' | 'Working' | 'Qualified' | 'Nurture' | 'Disqualified'>('All');
  const [selected, setSelected] = useState<Lead | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<string | null>(null);

  async function fetchLeads() {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (band !== 'All') params.set('band', band);
    if (status !== 'All') params.set('status', status);
    const res = await fetch('/api/leads?' + params.toString(), { cache: 'no-store' });
    const data = await res.json();
    setLeads(data.leads);
  }

  useEffect(() => { fetchLeads(); }, [q, band, status]);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setUploading(true); setUploadResult(null);
    try {
      const res = await fetch('/api/upload-csv', { method:'POST', body: fd });
      const out = await res.json();
      setUploadResult(`Imported: ${out.upserts} | Skipped: ${out.skipped}`);
      await fetchLeads();
      form.reset();
    } catch (err) {
      setUploadResult('Upload failed');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="grid grid-cols-[260px_1fr] gap-5">
      <aside className="space-y-4">
        <div className="card space-y-3">
          <div>
            <label className="text-sm text-zinc-400">Search</label>
            <input className="input mt-1" placeholder="name, company, email" value={q} onChange={e=>setQ(e.target.value)} />
          </div>
          <div>
            <label className="text-sm text-zinc-400">Score band</label>
            <select className="select mt-1" value={band} onChange={e=>setBand(e.target.value as any)}>
              <option>All</option><option>Hot</option><option>Warm</option><option>Cold</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-zinc-400">Status</label>
            <select className="select mt-1" value={status} onChange={e=>setStatus(e.target.value as any)}>
              <option>All</option><option>New</option><option>Working</option><option>Qualified</option><option>Nurture</option><option>Disqualified</option>
            </select>
          </div>
          <button className="btn w-full" onClick={()=>fetchLeads()}>Refresh</button>
        </div>

        <div className="card">
          <h3 className="font-medium mb-2">Outbound CSV upload</h3>
          <p className="text-sm text-zinc-400 mb-3">Upload a .csv with headers: firstName, lastName, email, company, domain, interest, owner, notes, sourceDetail</p>
          <form onSubmit={handleUpload} className="space-y-2">
            <input type="file" name="file" accept=".csv" className="input" required />
            <button className="btn w-full" disabled={uploading}>{uploading ? 'Uploading…' : 'Upload & Import'}</button>
          </form>
          {uploadResult && <div className="text-sm mt-2">{uploadResult}</div>}
        </div>
      </aside>

      <main className="space-y-3">
        <div className="card">
          <div className="grid grid-cols-[1.2fr,1fr,0.6fr,0.8fr,1fr,0.8fr,0.8fr] gap-3 px-3 mb-2 text-xs text-zinc-400">
            <div>Name</div><div>Company</div><div>Score</div><div>Source</div><div>Interest</div><div>Owner</div><div>Status</div>
          </div>
          {leads.map(l => (
            <button key={l.id} className="table-row text-left" onClick={()=>setSelected(l)}>
              <div className="truncate">{[l.firstName, l.lastName].filter(Boolean).join(' ') || l.email || 'Unknown'}</div>
              <div className="truncate">{l.company || '-'}</div>
              <div className={clsx('badge text-center w-max', l.scoreBand==='Hot' && 'border-red-500/40', l.scoreBand==='Warm' && 'border-yellow-500/40', l.scoreBand==='Cold' && 'border-zinc-700')}>{l.leadScore} ({l.scoreBand})</div>
              <div>{l.sourceType}{l.sourceDetail ? ` · ${l.sourceDetail}`:''}</div>
              <div>{l.interest || '-'}</div>
              <div>{l.owner || '-'}</div>
              <div>{l.status}</div>
            </button>
          ))}
          {leads.length === 0 && <div className="text-sm text-zinc-400 px-3 py-6">No leads match the filters.</div>}
        </div>

        {selected && (
          <div className="card">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-medium">{[selected.firstName, selected.lastName].filter(Boolean).join(' ') || selected.email}</h3>
                <div className="text-sm text-zinc-400">{selected.company} · {selected.email}</div>
              </div>
              <button className="btn" onClick={()=>setSelected(null)}>Close</button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div><span className="badge">Score: {selected.leadScore} ({selected.scoreBand})</span></div>
                <div className="text-sm"><span className="text-zinc-400">Source:</span> {selected.sourceType}{selected.sourceDetail ? ` · ${selected.sourceDetail}`:''}</div>
                <div className="text-sm"><span className="text-zinc-400">Interest:</span> {selected.interest || '-'}</div>
                <div className="text-sm"><span className="text-zinc-400">Landing page:</span> {selected.landingPage || '-'}</div>
                <div className="text-sm"><span className="text-zinc-400">Last seen:</span> {new Date(selected.lastSeenAt).toLocaleString()}</div>
              </div>
              <div className="space-y-2">
                <form onSubmit={async (e)=>{
                  e.preventDefault();
                  const form = e.currentTarget as HTMLFormElement;
                  const formData = new FormData(form);
                  await fetch('/api/leads', { method:'PATCH', body: formData });
                  await fetchLeads();
                }} className="space-y-2">
                  <input type="hidden" name="id" value={selected.id} />
                  <div>
                    <label className="text-sm text-zinc-400">Owner</label>
                    <input className="input mt-1" name="owner" defaultValue={selected.owner || ''} />
                  </div>
                  <div>
                    <label className="text-sm text-zinc-400">Status</label>
                    <select className="select mt-1" name="status" defaultValue={selected.status}>
                      <option>New</option><option>Working</option><option>Qualified</option><option>Nurture</option><option>Disqualified</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn" type="submit">Save</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
