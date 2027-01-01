"use client";

import { useEffect, useState } from "react";

const categories = ["AI","ANIME","AUDIO-EDIT","CONVERTER","DOWNLOAD","GREETINGS","GROUP","MANAGE","MISC","NEWS","PRIVACY","SEARCH","SERVER","STALK","SUPPORT","TOOLS","WHATSAPP","GENERAL","OWNER"];

export default function PluginMarket() {
  const [plugins, setPlugins] = useState([]);
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [pending, setPending] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copiedPluginId, setCopiedPluginId] = useState(null);
  const [form, setForm] = useState({ name: "", category: "MISC", rawUrl: "", description: "" });

  async function refresh() {
    setLoading(true);
    try {
      const response = await fetch("/api/plugins", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load marketplace.");
      setPlugins(data.plugins || []);
      setPending(data.pending || []);
      setIsAdmin(Boolean(data.isAdmin));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { refresh(); }, []);

  const visiblePlugins = activeCategory === "ALL" ? plugins : plugins.filter(plugin => String(plugin.category || "").toUpperCase() === activeCategory);
  const categoryCount = category => plugins.filter(plugin => String(plugin.category || "").toUpperCase() === category).length;

  async function copyPluginUrl(plugin) {
    try {
      await navigator.clipboard.writeText(plugin.raw_url);
      setCopiedPluginId(plugin.id);
      window.setTimeout(() => setCopiedPluginId(current => current === plugin.id ? null : current), 1800);
    } catch {
      setError("Could not copy this URL. Please open the raw plugin and copy its address.");
    }
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/plugins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Submission failed.");
      setMessage("Your plugin has been submitted and is waiting for creator approval.");
      setForm({ name: "", category: "MISC", rawUrl: "", description: "" });
      await refresh();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function review(id, decision) {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/plugins", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, decision }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Review failed.");
      setMessage(decision === "approve" ? "Plugin approved and published." : "Submission declined.");
      await refresh();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return (
    <main className="market">
      <header className="top">
        <a className="brand" href="/home"><span className="mark">S</span><span>SPIDER<span className="accent">-MD</span><small>PLUGIN MARKETPLACE</small></span></a>
        <a className="back" href="/home">← Dashboard</a>
      </header>

      <section className="hero">
        <div className="kicker">SPIDER-MD COMMUNITY / EXTENSIONS</div>
        <h1>PLUGIN <span>MARKET.</span></h1>
        <p>Discover community extensions or submit your own creation for review by the SPIDER-MD creator.</p>
        <div className="stats"><span>{plugins.length} PUBLISHED</span><span>CREATOR REVIEW REQUIRED</span></div>
      </section>

      <section className="content">
        <div className="section-head"><div><div className="kicker">01 / COMMUNITY LIBRARY</div><h2>Approved plugins</h2></div><button className="refresh" onClick={refresh}>↻ Refresh</button></div>
        <div className="category-folders">
          <button className={activeCategory === "ALL" ? "folder active" : "folder"} onClick={() => setActiveCategory("ALL")}><strong>ALL PLUGINS</strong><span>{plugins.length} items</span></button>
          {categories.map(category => <button key={category} className={activeCategory === category ? "folder active" : "folder"} onClick={() => setActiveCategory(category)}><strong>{category}</strong><span>{categoryCount(category)} items</span></button>)}
        </div>
        {loading ? <p className="muted">Loading approved plugins...</p> : visiblePlugins.length === 0 ? <div className="empty">No approved plugins in this category yet.</div> : <div className="grid">{visiblePlugins.map(plugin => <article className="plugin" key={plugin.id}><div className="plugin-top"><span className="category">{plugin.category}</span><span className="approved">✓ APPROVED</span></div><h3>{plugin.name}</h3><p>{plugin.description}</p><div className="by">SUBMITTED BY @{plugin.github_username}</div><div className="plugin-links"><a className="copy" href={plugin.raw_url} target="_blank" rel="noreferrer">Open raw plugin ↗</a><button className="copy-url" type="button" onClick={() => copyPluginUrl(plugin)}>{copiedPluginId === plugin.id ? "Copied ✓" : "Copy URL"}</button></div></article>)}</div>}
      </section>

      <section className="submit-section">
        <div className="kicker">02 / CONTRIBUTE TO THE ECOSYSTEM</div>
        <h2>Submit a <span>plugin.</span></h2>
        <p className="muted">Share your raw GitHub Gist URL. Submissions remain private until they pass creator review.</p>
        <form onSubmit={submit}>
          <label>Plugin name<input required minLength="2" maxLength="80" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Audio Enhancement"/></label>
          <label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
          <label className="wide">Raw GitHub Gist URL<input required type="url" value={form.rawUrl} onChange={e=>setForm({...form,rawUrl:e.target.value})} placeholder="https://gist.githubusercontent.com/username/id/raw/file.mjs"/></label>
          <label className="wide">Description<textarea required minLength="8" maxLength="500" rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe what your plugin does and its commands."/></label>
          <button className="submit" disabled={busy}>{busy ? "Please wait..." : "Submit for creator approval →"}</button>
        </form>
        {message && <div className="notice">{message}</div>}
        {error && <div className="error">{error}</div>}
      </section>

      {isAdmin && <section className="content review"><div className="kicker">03 / CREATOR CONTROL</div><h2>Pending submissions <span>({pending.length})</span></h2>{pending.length===0?<div className="empty">There are no pending submissions.</div>:<div className="grid">{pending.map(item=><article className="plugin" key={item.id}><span className="category">{item.category}</span><h3>{item.name}</h3><p>{item.description}</p><div className="by">BY @{item.github_username}</div><a className="raw" href={item.raw_url} target="_blank" rel="noreferrer">Inspect raw Gist ↗</a><div className="actions"><button disabled={busy} onClick={()=>review(item.id,"approve")}>Approve</button><button disabled={busy} onClick={()=>review(item.id,"decline")}>Decline</button></div></article>)}</div>}</section>}

      <footer>SPIDER-MD · BUILT BY BLIX-XER <a href="/home">Return to website ↗</a></footer>

      <style jsx>{`
        .market{min-height:100vh;color:#f3f6ff;background:#070d16;font-family:Arial,sans-serif;padding-bottom:30px}
        .top{height:76px;padding:0 7%;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff16}
        .brand{display:flex;align-items:center;gap:11px;font-weight:700;letter-spacing:1px}.brand small{display:block;color:#7f91a8;font-size:8px;letter-spacing:1.5px;margin-top:4px}
        .mark{width:38px;height:38px;border:1px solid #47e6c1;border-radius:10px;display:grid;place-items:center;color:#47e6c1;font-size:22px}.accent,h1 span,h2 span{color:#47e6c1}
        .back{color:#a6b5c7;font-size:12px}.hero{padding:75px 9% 55px;border-bottom:1px solid #ffffff12}
        .kicker{font:10px monospace;letter-spacing:1.8px;color:#47e6c1}.hero h1{font-size:clamp(42px,7vw,70px);letter-spacing:-3px;margin:18px 0}
        .hero p,.muted{color:#9aa8bb;line-height:1.8;font-size:13px;max-width:650px}.stats{display:flex;gap:12px;flex-wrap:wrap;margin-top:25px}
        .stats span,.category{font:9px monospace;letter-spacing:1px;color:#a9c9c0;border:1px solid #47e6c13b;padding:8px 10px;border-radius:5px}
        .content{padding:60px 9%}.section-head{display:flex;align-items:center;justify-content:space-between;gap:15px}.section-head h2,.submit-section h2,.review h2{font-size:32px;margin:12px 0 25px}
        .refresh{background:#142231;border:1px solid #ffffff22;color:#d8e3ed;border-radius:6px;padding:10px 14px}
        .category-folders{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin:22px 0 25px}.folder{display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left;background:#101a28;border:1px solid #ffffff1b;border-radius:8px;padding:14px;color:#dce7f2;cursor:pointer}.folder strong{font:10px monospace;letter-spacing:1px}.folder span{font:10px Arial;color:#8294a9}.folder.active{border-color:#47e6c1;background:#47e6c10d}
        .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:15px}.plugin{border:1px solid #ffffff1b;background:#101a28;border-radius:10px;padding:20px;min-width:0}
        .plugin-top{display:flex;justify-content:space-between;gap:8px;align-items:center}.approved{font:9px monospace;color:#47e6c1}
        .plugin h3{font-size:19px;margin:23px 0 8px}.plugin p{font-size:12px;line-height:1.7;color:#a1afc0;min-height:42px}
        .by{font:9px monospace;color:#71849a;margin:20px 0}.copy,.raw{display:inline-block;color:#47e6c1;font-size:12px;border:1px solid #47e6c148;border-radius:5px;padding:10px 12px}.plugin-links{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.copy-url{display:inline-block;color:#dce7f2;background:#142231;font-size:12px;border:1px solid #ffffff35;border-radius:5px;padding:10px 12px;cursor:pointer}
        .empty{border:1px dashed #ffffff2b;padding:25px;border-radius:9px;color:#94a4b8;font-size:13px}
        .submit-section{margin:0 9%;padding:38px;border:1px solid #47e6c13b;background:#101a27;border-radius:13px}.submit-section>p{margin-bottom:25px}
        form{display:grid;grid-template-columns:1fr 1fr;gap:16px}label{display:grid;gap:8px;color:#cbd6e3;font-size:11px}
        input,select,textarea{width:100%;background:#080f19;border:1px solid #ffffff25;border-radius:6px;padding:13px;color:#f3f6ff;font:12px Arial;outline:none}
        input:focus,select:focus,textarea:focus{border-color:#47e6c1}.wide{grid-column:1/-1}.submit{grid-column:1/-1;justify-self:start;background:#47e6c1;color:#06120f;border:0;border-radius:6px;padding:14px 18px;font-weight:700}
        button:disabled{opacity:.55}.notice,.error{margin-top:18px;font-size:12px;padding:12px;border-radius:6px}.notice{color:#8cebd5;background:#47e6c112}.error{color:#ffaaaa;background:#ff555512}
        .review{padding-top:75px}.review h2 span{font-size:16px}.actions{display:flex;gap:10px;margin-top:18px}.actions button{padding:10px 15px;border-radius:5px;border:1px solid #47e6c15c;background:#47e6c1;color:#07130f;font-weight:700}.actions button+button{background:transparent;color:#ffaaaa;border-color:#ffaaaa66}
        footer{margin:60px 9% 0;padding-top:22px;border-top:1px solid #ffffff18;display:flex;justify-content:space-between;gap:15px;color:#7d8da2;font:9px monospace;letter-spacing:1px}footer a{color:#47e6c1}
        @media(max-width:600px){.top{padding:0 5%}.hero,.content{padding-left:6%;padding-right:6%}.submit-section{margin:0 5%;padding:24px 18px}form{grid-template-columns:1fr}.wide,.submit{grid-column:auto}.section-head{align-items:flex-start}.hero{padding-top:55px}footer{margin-left:6%;margin-right:6%;flex-direction:column}}
      `}</style>
    </main>
  );
}
