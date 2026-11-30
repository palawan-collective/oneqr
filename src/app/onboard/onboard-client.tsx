"use client";

import { useState } from "react";

type Flags = Record<string, boolean>;

const STEPS = ["Welcome", "Your business", "Your brand", "The buttons", "Your agent", "Done"];

const BUTTONS: { key: string; icon: string; label: string }[] = [
  { key: "featureOrdering", icon: "🍽️", label: "Order to room" },
  { key: "featurePayments", icon: "💳", label: "Pay" },
  { key: "featureTours", icon: "🛺", label: "Local tours" },
  { key: "featureReviews", icon: "⭐", label: "Reviews" },
  { key: "featureWaiter", icon: "🙋", label: "Guest relations" },
  { key: "featureBill", icon: "🧾", label: "Request bill" },
  { key: "featureAgent", icon: "✦", label: "Built-in agent" },
];

export default function OnboardClient() {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ hub: string; admin: string } | null>(null);
  const [origin, setOrigin] = useState("");

  const [form, setForm] = useState({
    name: "",
    slug: "",
    tableCount: "5",
    email: "",
    password: "",
    welcome: "",
    logoDataUrl: "",
    primary: "#0f766e",
    accent: "#f59e0b",
    font: "system",
    notes: "",
    toursUrl: "",
    reviewsUrl: "",
    whatsapp: "",
    aiKey: "",
    flags: {
      featureOrdering: true,
      featurePayments: true,
      featureTours: true,
      featureReviews: true,
      featureWaiter: true,
      featureBill: true,
      featureAgent: true,
    } as Flags,
  });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const toggle = (k: string) => setForm((f) => ({ ...f, flags: { ...f.flags, [k]: !f.flags[k] } }));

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

  const slugify = (v: string) =>
    v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

  const canAdvance =
    step === 1
      ? form.name.length >= 2 && form.slug.length >= 2 && form.email.includes("@") && form.password.length >= 8
      : true;

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const out = (await res.json()) as { hub?: string; admin?: string; error?: string };
      if (!res.ok || !out.hub) {
        setError(out.error ? out.error.replace(/_/g, " ") : "Setup failed. Please try again.");
        setStep(1);
        return;
      }
      setOrigin(window.location.origin);
      setResult({ hub: out.hub, admin: out.admin || "/admin" });
      setStep(5);
    } catch {
      setError("Connection failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: form.primary }}>◉</span>
        <span className="font-bold">OneQR</span>
        <span className="ml-auto text-xs muted">Step {step + 1} of {STEPS.length}</span>
      </div>

      <div className="mt-6 flex gap-1">
        {STEPS.map((s, i) => (
          <div key={s} className={`h-1 flex-1 rounded ${i <= step ? "" : "opacity-20"}`} style={{ background: form.primary }} />
        ))}
      </div>

      <div className="card mt-6 p-6">
        {step === 0 && (
          <div>
            <h1 className="text-2xl font-bold">One code. Everything your guest needs.</h1>
            <p className="mt-3 muted">
              Your restaurant or resort currently has five QR codes: menu, payment, reviews, tours and room service.
              We replace all of them with one branded code that opens a clean mobile page.
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              <li>✓ No app, no login, no downloads for your guests</li>
              <li>✓ Upload your logo and brand colours — no code</li>
              <li>✓ Add your own AI key, or switch on our ready agent</li>
              <li>✓ You choose: set it up yourself, or we do it for you</li>
            </ul>
            <button onClick={() => setStep(1)} className="btn-primary mt-6 w-full px-5 py-3">Start setup</button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Your business</h2>
            <label className="block text-sm"><span className="muted">Business name</span>
              <input className="input mt-1" value={form.name} onChange={(e) => { set("name", e.target.value); if (!form.slug) set("slug", slugify(e.target.value)); }} placeholder="Isla Vista Resort" />
            </label>
            <label className="block text-sm"><span className="muted">Your link name (letters and dashes only)</span>
              <input className="input mt-1" value={form.slug} onChange={(e) => set("slug", slugify(e.target.value))} placeholder="isla-vista-resort" />
            </label>
            <label className="block text-sm"><span className="muted">Number of tables / rooms</span>
              <input className="input mt-1" type="number" min="1" max="200" value={form.tableCount} onChange={(e) => set("tableCount", e.target.value)} />
            </label>
            <label className="block text-sm"><span className="muted">Owner email</span>
              <input className="input mt-1" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@business.com" />
            </label>
            <label className="block text-sm"><span className="muted">Password (at least 8 characters)</span>
              <input className="input mt-1" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} />
            </label>
            <label className="block text-sm"><span className="muted">Welcome message (optional)</span>
              <input className="input mt-1" value={form.welcome} onChange={(e) => set("welcome", e.target.value)} placeholder="Welcome! Scan once, everything is here." />
            </label>
            <button disabled={!canAdvance} onClick={() => setStep(2)} className="btn-primary w-full px-5 py-3">Continue</button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Your brand</h2>
            <label className="block text-sm"><span className="muted">Logo (PNG, JPG or WebP)</span>
              <input className="input mt-1" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => pickLogo(e.target.files?.[0])} />
            </label>
            {form.logoDataUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.logoDataUrl} alt="Logo preview" className="h-20 w-20 rounded-xl object-contain" />
            )}
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm"><span className="muted">Brand colour</span>
                <input type="color" className="mt-1 h-10 w-full cursor-pointer rounded border line" value={form.primary} onChange={(e) => set("primary", e.target.value)} />
              </label>
              <label className="block text-sm"><span className="muted">Accent colour</span>
                <input type="color" className="mt-1 h-10 w-full cursor-pointer rounded border line" value={form.accent} onChange={(e) => set("accent", e.target.value)} />
              </label>
            </div>
            <label className="block text-sm"><span className="muted">Brand guidelines / notes (optional)</span>
              <textarea className="input mt-1" rows={4} value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Tone, fonts, words to avoid, offers to highlight..." />
            </label>
            <div className="flex gap-2">
              <button onClick={() => setStep(1)} className="btn-ghost px-5 py-3">Back</button>
              <button onClick={() => setStep(3)} className="btn-primary flex-1 px-5 py-3">Continue</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">What can guests do?</h2>
            <p className="text-sm muted">These become the buttons on your one QR page. Turn off anything you do not offer.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {BUTTONS.map((b) => (
                <button key={b.key} onClick={() => toggle(b.key)} className={`card flex items-center gap-3 p-3 text-left ${form.flags[b.key] ? "" : "opacity-50"}`}>
                  <span className="text-xl">{b.icon}</span>
                  <span className="text-sm font-medium">{b.label}</span>
                  <span className="ml-auto">{form.flags[b.key] ? "✓" : "○"}</span>
                </button>
              ))}
            </div>
            <label className="block text-sm"><span className="muted">Tours link (optional)</span>
              <input className="input mt-1" value={form.toursUrl} onChange={(e) => set("toursUrl", e.target.value)} placeholder="https://..." />
            </label>
            <label className="block text-sm"><span className="muted">Reviews link (optional)</span>
              <input className="input mt-1" value={form.reviewsUrl} onChange={(e) => set("reviewsUrl", e.target.value)} placeholder="https://..." />
            </label>
            <label className="block text-sm"><span className="muted">WhatsApp number (optional)</span>
              <input className="input mt-1" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="639xxxxxxxxx" />
            </label>
            <div className="flex gap-2">
              <button onClick={() => setStep(2)} className="btn-ghost px-5 py-3">Back</button>
              <button onClick={() => setStep(4)} className="btn-primary flex-1 px-5 py-3">Continue</button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Your agent</h2>
            <p className="text-sm muted">
              The built-in agent answers guest questions about your menu, rooms, tours and reviews.
              Bring your own AI key — we never see it in the browser and never charge for model calls.
            </p>
            <button onClick={() => toggle("featureAgent")} className={`card flex w-full items-center p-4 text-left ${form.flags.featureAgent ? "" : "opacity-60"}`}>
              <span className="text-xl">✦</span>
              <span className="ml-3 font-medium">Built-in guest agent</span>
              <span className="ml-auto">{form.flags.featureAgent ? "On" : "Off"}</span>
            </button>
            {form.flags.featureAgent && (
              <label className="block text-sm"><span className="muted">AI key (OpenAI-compatible / OpenRouter)</span>
                <input className="input mt-1" type="password" value={form.aiKey} onChange={(e) => set("aiKey", e.target.value)} placeholder="sk-or-..." />
              </label>
            )}
            {error && <p className="text-sm" style={{ color: "#dc2626" }}>{error}</p>}
            <div className="flex gap-2">
              <button onClick={() => setStep(3)} className="btn-ghost px-5 py-3">Back</button>
              <button disabled={busy} onClick={submit} className="btn-primary flex-1 px-5 py-3">
                {busy ? "Setting up..." : "Create my OneQR"}
              </button>
            </div>
          </div>
        )}

        {step === 5 && result && (
          <div className="text-center">
            <div className="text-4xl">🎉</div>
            <h2 className="mt-3 text-2xl font-bold">Your one QR is ready.</h2>
            <div className="mx-auto mt-5 w-fit rounded-xl bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/qr?data=${encodeURIComponent(origin + result.hub)}&size=420`} alt="Your QR code" className="h-52 w-52" />
            </div>
            <p className="mt-4 text-sm muted">Print this code and put it on every table. One code replaces all five.</p>
            <a href={result.hub} className="btn-primary mt-5 block px-5 py-3">Open the guest page</a>
            <a href={result.admin} className="btn-ghost mt-3 block px-5 py-3">Open your dashboard</a>
            <p className="mt-5 text-xs muted">Tip: in Settings you can change colours, buttons and your AI key any time.</p>
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-xs muted">OneQR · one code, everything</p>
    </main>
  );
}
