import Link from "next/link";

const features = [
  ["◉", "One code, not five", "Menu, room orders, payment, tours, reviews and messages on one page."],
  ["⚡", "Updates instantly", "Change a price once. Every table sees it. No reprinting."],
  ["🧩", "Your brand", "Logo, colours and tone applied in a five-minute setup."],
  ["✦", "Agent included", "Plug in your own AI key, or switch on our ready guest agent."],
  ["📱", "No app for guests", "They scan, tap, and you get the order on a live staff panel."],
  ["🔒", "Yours to run", "Hosted for you, or on your own server. No commission."],
] as const;

export default function Landing() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-xl text-white">◉</span>
        <h1 className="text-3xl font-bold tracking-tight">OneQR</h1>
        <span className="chip px-3 py-1 text-xs muted">one code · everything</span>
      </div>

      <p className="mt-8 max-w-2xl text-2xl leading-relaxed">
        Your guests shouldn&apos;t need five QR codes.
        <span className="muted"> Give them one, and let it run the whole visit.</span>
      </p>

      <div className="mt-9 flex flex-wrap gap-3">
        <Link href="/buy" className="btn-primary px-6 py-3">See the offer and buy</Link>
        <Link href="/m/demo?table=1" className="btn-ghost px-6 py-3">See a guest page</Link>
      </div>
      <p className="mt-3 text-sm muted">Setup takes five minutes. No code, no downloads.</p>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(([icon, title, desc]) => (
          <div key={title} className="card p-5">
            <div className="text-2xl">{icon}</div>
            <h3 className="mt-2 font-semibold">{title}</h3>
            <p className="mt-1 text-sm muted">{desc}</p>
          </div>
        ))}
      </div>

      <section className="card mt-14 p-6">
        <h2 className="text-xl font-bold">Two ways to start</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <h3 className="font-semibold">Do it yourself</h3>
            <p className="mt-1 text-sm muted">Upload your logo, pick your buttons, paste your AI key. Live today.</p>
          </div>
          <div>
            <h3 className="font-semibold">We do it for you</h3>
            <p className="mt-1 text-sm muted">Send us your menu and brand guide. We set it up, print the cards, and keep it running.</p>
          </div>
        </div>
        <Link href="/onboard" className="btn-primary mt-6 inline-block px-5 py-3">Start setup</Link>
      </section>

      <footer className="mt-16 border-t pt-6 text-sm muted line">
        OneQR · one code, everything
      </footer>
    </main>
  );
}
