"use client";
import { useEffect, useState } from "react";
import { upload } from "@vercel/blob/client";

const EMPTY = { name: "", price: "", category: "Mains", emoji: "🍽️", description: "", available: "1" };

async function api(url, opts) {
  const r = await fetch(url, opts);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || "Request failed"); e.status = r.status; throw e; }
  return j;
}
const json = (method, body) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export default function Admin() {
  const [authed, setAuthed] = useState(null); // null = checking
  const [pw, setPw] = useState("");
  const [lmsg, setLmsg] = useState(null);
  const [dishes, setDishes] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [files, setFiles] = useState({});
  const [remove, setRemove] = useState({});
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);

  const load = async () => {
    try { setDishes(await api("/api/admin/dishes")); setAuthed(true); }
    catch (e) { if (e.status === 401) setAuthed(false); else setMsg({ err: e.message }); }
  };
  useEffect(() => { load(); }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const reset = () => { setEditing(null); setForm(EMPTY); setFiles({}); setRemove({}); setPreviewUrl(null); };

  async function login() {
    try { await api("/api/login", json("POST", { password: pw })); setPw(""); setLmsg(null); await load(); }
    catch (e) { setLmsg(e.message); }
  }

  function startEdit(d) {
    setEditing(d); setFiles({}); setRemove({}); setPreviewUrl(d.model);
    setForm({ name: d.name, price: d.price, category: d.category, emoji: d.emoji, description: d.description, available: d.available ? "1" : "0" });
    scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(e) {
    e.preventDefault(); setMsg(null);
    try {
      const url = {};
      for (const [key, file] of Object.entries(files)) {
        setBusy(`Uploading ${file.name}…`);
        const blob = await upload(file.name, file, { access: "public", handleUploadUrl: "/api/admin/upload" });
        url[key] = blob.url;
      }
      setBusy("Saving…");
      const keep = (key, cur, rm) => url[key] ?? (remove[rm] ? null : cur ?? null);
      const body = {
        ...form, available: form.available === "1",
        model: keep("model", editing?.model, "model"),
        iosModel: keep("iosModel", editing?.iosModel, "iosModel"),
        image: keep("image", editing?.image, "image"),
      };
      await api(editing ? `/api/admin/dishes/${editing.id}` : "/api/admin/dishes", json(editing ? "PUT" : "POST", body));
      setMsg({ ok: editing ? "Saved." : "Dish added." }); reset(); await load();
    } catch (err) { setMsg({ err: err.message }); }
    setBusy("");
  }

  async function del(d) {
    if (!confirm("Delete this dish and its files? This can't be undone.")) return;
    try { await api(`/api/admin/dishes/${d.id}`, { method: "DELETE" }); if (editing?.id === d.id) reset(); await load(); }
    catch (err) { setMsg({ err: err.message }); }
  }

  const pickFile = key => e => {
    const f = e.target.files[0];
    setFiles(s => { const n = { ...s }; f ? n[key] = f : delete n[key]; return n; });
    if (key === "model" && f) setPreviewUrl(URL.createObjectURL(f));
  };

  if (authed === null) return <div className="admin"><div className="wrap">Loading…</div></div>;

  if (!authed) return (
    <div className="admin"><div className="wrap">
      <div id="login" className="panel">
        <h2>Admin login</h2>
        {lmsg && <div className="msg err">{lmsg}</div>}
        <label>Password</label>
        <input type="password" value={pw} onChange={e => setPw(e.target.value)} onKeyDown={e => e.key === "Enter" && login()} autoComplete="current-password" />
        <p><button className="primary" style={{ width: "100%" }} onClick={login}>Log in</button></p>
      </div>
    </div></div>
  );

  return (
    <div className="admin"><div className="wrap">
      <div className="top"><h1>Menu admin</h1>
        <div><a href="/" target="_blank">View menu ↗</a> &nbsp;
          <button onClick={async () => { await fetch("/api/logout", { method: "POST" }); setAuthed(false); }}>Log out</button></div></div>

      <form className="panel" onSubmit={save}>
        <h2>{editing ? "Edit: " + editing.name : "Add a dish"}</h2>
        {msg?.err && <div className="msg err">{msg.err}</div>}
        {msg?.ok && <div className="msg ok">{msg.ok}</div>}
        <div className="grid">
          <div><label>Name *</label><input type="text" required maxLength={120} value={form.name} onChange={set("name")} /></div>
          <div><label>Price *</label><input type="number" step="0.01" min="0" required value={form.price} onChange={set("price")} /></div>
          <div><label>Category</label>
            <input type="text" list="cats" value={form.category} onChange={set("category")} />
            <datalist id="cats">{[...new Set(dishes.map(d => d.category))].map(c => <option key={c} value={c} />)}</datalist></div>
          <div><label>Emoji (fallback icon)</label><input type="text" maxLength={8} value={form.emoji} onChange={set("emoji")} /></div>
          <div className="full"><label>Description</label><textarea maxLength={500} value={form.description} onChange={set("description")} /></div>
          <div>
            <label>3D model (.glb) — Android &amp; web AR</label>
            <input type="file" accept=".glb" onChange={pickFile("model")} />
            {editing?.model && <div className="cur">Current model attached <label><input type="checkbox" checked={!!remove.model} onChange={e => setRemove(r => ({ ...r, model: e.target.checked }))} /> remove</label></div>}
            <div className="hint">Max 50 MB. Keep under ~10 MB for fast loading.</div>
          </div>
          <div>
            <label>iPhone model (.usdz) — optional</label>
            <input type="file" accept=".usdz" onChange={pickFile("iosModel")} />
            {editing?.iosModel && <div className="cur">Current .usdz attached <label><input type="checkbox" checked={!!remove.iosModel} onChange={e => setRemove(r => ({ ...r, iosModel: e.target.checked }))} /> remove</label></div>}
          </div>
          <div>
            <label>Photo (optional)</label>
            <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={pickFile("image")} />
            {editing?.image && <div className="cur">Current photo attached <label><input type="checkbox" checked={!!remove.image} onChange={e => setRemove(r => ({ ...r, image: e.target.checked }))} /> remove</label></div>}
          </div>
          <div><label>Visible on menu</label>
            <select value={form.available} onChange={set("available")}><option value="1">Yes</option><option value="0">Hidden</option></select></div>
          {previewUrl && !remove.model && <div className="full"><model-viewer src={previewUrl} camera-controls="" auto-rotate="" /></div>}
        </div>
        <p style={{ marginBottom: 0 }}>
          <button className="primary" disabled={!!busy}>{busy || (editing ? "Save changes" : "Add dish")}</button>{" "}
          {editing && <button type="button" onClick={reset}>Cancel edit</button>}
        </p>
      </form>

      <div className="panel"><h2>Dishes</h2>
        {!dishes.length && <p style={{ color: "var(--muted)" }}>No dishes yet.</p>}
        {dishes.map(d => (
          <div className="row" key={d.id}>
            <div className="t">{d.emoji}</div>
            <div className="i"><b>{d.name} {d.model && <span className="badge">AR</span>}{!d.available && <span className="badge off">hidden</span>}</b>
              <small>{d.category} · ${Number(d.price).toFixed(2)}</small></div>
            <button onClick={() => startEdit(d)}>Edit</button>
            <button className="danger" onClick={() => del(d)}>Delete</button>
          </div>
        ))}
      </div>
    </div></div>
  );
}
