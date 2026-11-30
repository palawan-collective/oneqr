"use client";

import { useState, type CSSProperties } from "react";

type HubData = {
  slug: string;
  name: string;
  logoUrl: string | null;
  primary: string;
  welcome: string;
  table: number;
  token: string;
  whatsapp: string | null;
  toursUrl: string | null;
  reviewsUrl: string | null;
  features: Record<string, boolean>;
};

type Msg = { role: "user" | "assistant"; text: string };

export default function HubClient({ data }: { data: HubData }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: `Hi! I'm the ${data.name} assistant. Ask me about the menu, your room, tours or anything else.` },
  ]);

  const menu = `/m/${data.slug}?table=${data.table}&t=${data.token}`;
  const wa = data.whatsapp ? `https://wa.me/${data.whatsapp.replace(/\D/g, "")}` : null;
  const search = encodeURIComponent(data.name);

  const actions: { key: string; icon: string; label: string; sub: string; href: string }[] = [
    { key: "menu", icon: "📋", label: "Menu", sub: "Browse everything", href: menu },
    { key: "order", icon: "🍽️", label: "Order to room", sub: "Sent to staff", href: `${menu}&order=1` },
    { key: "pay", icon: "💳", label: "Pay", sub: "Settle your bill", href: `${menu}&pay=1` },
    { key: "tours", icon: "🛺", label: "Local tours", sub: "Things to do", href: data.toursUrl || `https://www.google.com/maps/search/?api=1&query=${search}%20tours` },
    { key: "reviews", icon: "⭐", label: "Reviews", sub: "Tell us how it went", href: data.reviewsUrl || `https://www.google.com/search?q=${search}%20reviews` },
    { key: "waiter", icon: "🙋", label: "Guest relations", sub: "Call a staff member", href: `${menu}#service` },
    { key: "whatsapp", icon: "💬", label: "Message us", sub: "Chat on WhatsApp", href: wa || `${menu}#service` },
  ].filter((a) => a.key === "menu" || (a.key === "whatsapp" && wa) || data.features[a.key]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setBusy(true);
    setMessages((m) => [...m, { role: "user", text }]);
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: data.slug, message: text, table: data.table }),
      });
      const out = (await res.json()) as { reply?: string; error?: string };
      setMessages((m) => [
        ...m,
        { role: "assistant", text: out.reply || out.error || "I could not answer that. Please try again." },
      ]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "Connection failed. Please try again." }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-lg px-5 py-8" style={{ "--venue-primary": data.primary } as CSSProperties}>
      <div className="card p-6 text-center">
        {data.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={data.logoUrl} alt={data.name} className="mx-auto mb-3 h-20 w-20 rounded-2xl object-contain" />
        ) : (
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl text-white" style={{ background: data.primary }}>◉</div>
        )}
        <h1 className="text-2xl font-bold">{data.name}</h1>
        <p className="mt-2 text-sm muted">{data.welcome}</p>
        <span className="chip mt-4 inline-block px-3 py-1 text-xs">Table {data.table} · one code, everything</span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {actions.map((a) => (
          <a key={a.key} href={a.href} className="card block p-5 no-underline transition hover:border-current" style={{ borderColor: "var(--line)" }}>
            <div className="text-3xl">{a.icon}</div>
            <div className="mt-3 font-semibold">{a.label}</div>
            <div className="text-xs muted">{a.sub}</div>
          </a>
        ))}
      </div>

      {data.features.agent && (
        <section className="card mt-5 overflow-hidden">
          <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between px-5 py-4 text-left font-semibold">
            <span>✦ Ask the {data.name} agent</span>
            <span className="muted">{open ? "−" : "+"}</span>
          </button>
          {open && (
            <div className="border-t line p-4">
              <div className="max-h-64 space-y-2 overflow-y-auto">
                {messages.map((m, i) => (
                  <div key={i} className={`rounded-xl px-3 py-2 text-sm ${m.role === "user" ? "ml-8 text-white" : "mr-8"}`} style={m.role === "user" ? { background: data.primary } : { background: "var(--bg)" }}>
                    {m.text}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input className="input" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask about the menu, room, tours..." />
                <button onClick={send} disabled={busy} className="btn-primary px-4">Send</button>
              </div>
            </div>
          )}
        </section>
      )}

      <p className="mt-8 text-center text-xs muted">Powered by OneQR</p>
    </main>
  );
}
