"use client";
import { useEffect, useRef, useState } from "react";

const money = n => "$" + Number(n).toFixed(2);

export default function Menu() {
  const [menu, setMenu] = useState(null);
  const [error, setError] = useState(false);
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState(null);
  const dlg = useRef(null);
  const mv = useRef(null);

  useEffect(() => {
    fetch("/api/menu").then(r => r.ok ? r.json() : Promise.reject()).then(setMenu).catch(() => setError(true));
  }, []);

  useEffect(() => {
    const d = dlg.current, v = mv.current;
    if (!d || !v) return;
    if (open) {
      v.setAttribute("src", open.model);
      open.iosModel ? v.setAttribute("ios-src", open.iosModel) : v.removeAttribute("ios-src");
      v.setAttribute("alt", "3D model of " + open.name);
      if (!d.open) d.showModal();
    } else if (d.open) d.close();
  }, [open]);

  const cats = ["All", ...new Set((menu || []).map(m => m.category))];
  const shown = (menu || []).filter(m => cat === "All" || m.category === cat);

  return (
    <>
      <header>
        <h1>Our Menu</h1>
        <p>Tap “View in AR” to see a dish on your table before you order.</p>
      </header>
      <nav>
        {cats.map(c => <button key={c} className={c === cat ? "on" : ""} onClick={() => setCat(c)}>{c}</button>)}
      </nav>
      <main>
        {error && <p>Couldn&apos;t load the menu.</p>}
        {menu && !menu.length && <p>The menu is empty.</p>}
        {!menu && !error && <p>Loading…</p>}
        {shown.map(m => (
          <div className="card" key={m.id}>
            <div className="thumb">
              {m.image ? <img src={m.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 14 }} /> : m.emoji}
            </div>
            <div className="info"><h3>{m.name}</h3><p>{m.description}</p><div className="price">{money(m.price)}</div></div>
            {m.model && <button className="ar" onClick={() => setOpen(m)}>View in AR</button>}
          </div>
        ))}
      </main>

      <dialog ref={dlg} onClose={() => setOpen(null)}>
        <div style={{ position: "relative" }}>
          <model-viewer ref={mv} camera-controls="" auto-rotate="" shadow-intensity="1" exposure="1.1"
            ar="" ar-modes="webxr scene-viewer quick-look" ar-scale="auto" alt="3D model of the dish">
            <button slot="ar-button" className="arbtn">👋 View on your table</button>
          </model-viewer>
        </div>
        <div className="bar">
          <div><b>{open?.name}</b><div style={{ color: "var(--muted)" }}>{open && money(open.price)}</div></div>
          <button className="close" onClick={() => setOpen(null)}>Close</button>
        </div>
      </dialog>
    </>
  );
}
