"use client";

import { useEffect, useState } from "react";

type Client = {
  id: string; name: string; slug: string; tables: number; items: number;
  hub: string; menu: string; logoUrl: string | null;
};

export default function DeskClient() {
  const [locked, setLocked] = useState(true);
  const [password, setPassword] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [created, setCreated] = useState<{ name: string; hub: string; slug: string } | null>(null);
  const [origin, setOrigin] = useState("");

  const [form, setForm] = useState({
    name: "", slug: "", tableCount: "5", welcome: "", logoDataUrl: "",
    primary: "#0f766e", menuLines: "", toursUrl: "", reviewsUrl: "",
    whatsapp: "", aiKey: "",
  });
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const load = async () => {
    const r = await fetch("/api/desk/clients");
    if (r.ok) {
      const out = (await r.json()) as { clients: Client[] };
      setClients(out.clients);
      setLocked(false);
    } else {
      setLocked(true);
    }
  };

  useEffect(() => {
    setOrigin(window.location.origin);
    void load();
  }, []);

  const login = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/desk/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (r.ok) await load();
      else setError("Wrong password");
    } finally {
      setBusy(false);
    }
  };

  const pickLogo = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 400 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
        set("logoDataUrl", c.toDataURL("image/png"));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const publish = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          flags: {
            featureOrdering: true, featurePayments: true, featureTours: true,
            featureReviews: true, featureWaiter: true, featureBill: true,
            featureAgent: Boolean(form.aiKey),
          },
        }),
      });
      const out = (await r.json()) as { hub?: string; slug?: string; error?: string };
      if (!r.ok || !out.hub) {
        setError(out.error ? out.error.replace(/_/g, " ") : "Could not publish");
        return;
      }
      setCreated({ name: form.name, hub: out.hub, slug: out.slug || "" });
      setForm({ name: "", slug: "", tableCount: "5", welcome: "", logoDataUrl: "", primary: "#0f766e", menuLines: "", toursUrl: "", reviewsUrl: "", whatsapp: "", aiKey: "" });
      setShowForm(false);
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (locked) {
    return (
      <main className="mx-auto max-w-sm px-5 py-20">
        <h1 className="text-2xl font-bold">OneQR Desk</h1>
        <p className="mt-2 text-sm muted">Operator access</p>
        <input className="input mt-6" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Desk password" onKeyDown={(e) => e.key === "Enter" && login()} />
        {error && <p className="mt-2 text-sm" style={{ color: "#dc2626" }}>{error}</p>}
        <button disabled={busy} onClick={login} className="btn-primary mt-3 w-full px-5 py-3">Open desk</button>
        <p className="mt-6 text-xs muted">Set DESK_PASSWORD on the server to change this.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white">◉</span>
        <h1 className="text-2xl font-bold">OneQR Desk</h1>
        <a href="/agent-desk" className="btn-ghost ml-auto px-4 py-2">Proposal tool</a>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary px-4 py-2">+ New client</button>
      </div>

      {created && (
        <div className="card mt-6 p-6 text-center">
          <div className="text-3xl">✅</div>
          <h2 className="mt-2 text-xl font-bold">{created.name} is live</h2>
          <div className="mx-auto mt-4 w-fit rounded-xl bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/qr?data=${encodeURIComponent(origin + created.hub)}&size=320`} alt="Client QR" className="h-40 w-40" />
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <a href={created.hub} target="_blank" rel="noreferrer" className="btn-primary px-4 py-2">Guest page</a>
            <a href={`/admin`} className="btn-ghost px-4 py-2">Dashboard</a>
          </div>
        </div>
      )}

      {showForm && (
        <section className="card mt-6 space-y-4 p-6">
          <h2 className="text-xl font-bold">New client — two minutes</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm"><span className="muted">Business name</span>
              <input className="input mt-1" value={form.name} onChange={(e) => { set("name", e.target.value); if (!form.slug) set("slug", e.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} />
            </label>
            <label className="block text-sm"><span className="muted">Link name</span>
              <input className="input mt-1" value={form.slug} onChange={(e) => set("slug", e.target.value)} />
            </label>
            <label className="block text-sm"><span className="muted">Tables / rooms</span>
              <input className="input mt-1" type="number" min="1" max="200" value={form.tableCount} onChange={(e) => set("tableCount", e.target.value)} />
            </label>
            <label className="block text-sm"><span className="muted">Brand colour</span>
              <input type="color" className="mt-1 h-10 w-full cursor-pointer rounded border line" value={form.primary} onChange={(e) => set("primary", e.target.value)} />
            </label>
          </div>
          <label className="block text-sm"><span className="muted">Logo</span>
            <input className="input mt-1" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => pickLogo(e.target.files?.[0])} />
          </label>
          <label className="block text-sm"><span className="muted">Welcome message</span>
            <input className="input mt-1" value={form.welcome} onChange={(e) => set("welcome", e.target.value)} />
          </label>
          <label className="block text-sm"><span className="muted">Menu — one item per line: Name, price</span>
            <textarea className="input mt-1" rows={6} value={form.menuLines} onChange={(e) => set("menuLines", e.target.value)} placeholder={"Adobo, 250\nSinigang, 280\nLumpia, 180"} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm"><span className="muted">Tours link</span><input className="input mt-1" value={form.toursUrl} onChange={(e) => set("toursUrl", e.target.value)} /></label>
            <label className="block text-sm"><span className="muted">Reviews link</span><input className="input mt-1" value={form.reviewsUrl} onChange={(e) => set("reviewsUrl", e.target.value)} /></label>
            <label className="block text-sm"><span className="muted">WhatsApp</span><input className="input mt-1" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} /></label>
            <label className="block text-sm"><span className="muted">AI key (optional)</span><input className="input mt-1" type="password" value={form.aiKey} onChange={(e) => set("aiKey", e.target.value)} /></label>
          </div>
          {error && <p className="text-sm" style={{ color: "#dc2626" }}>{error}</p>}
          <button disabled={busy} onClick={publish} className="btn-primary w-full px-5 py-3">{busy ? "Publishing..." : "Publish client"}</button>
        </section>
      )}

      <h2 className="mt-8 text-lg font-bold">Clients ({clients.length})</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {clients.map((c) => (
          <div key={c.id} className="card flex items-center gap-3 p-4">
            {c.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.logoUrl} alt="" className="h-10 w-10 rounded-lg object-contain" />
            ) : <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-700 text-white">◉</span>}
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{c.name}</div>
              <div className="text-xs muted">{c.tables} tables · {c.items} items</div>
            </div>
            <a href={c.hub} target="_blank" rel="noreferrer" className="chip px-3 py-1 text-xs">Open</a>
          </div>
        ))}
        {!clients.length && <p className="muted text-sm">No clients yet. Add the first one.</p>}
      </div>
    </main>
  );
}
