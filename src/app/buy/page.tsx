import Link from "next/link";

const includes = [
  ["◉", "One branded QR code", "Replaces the five codes on your table: menu, payment, reviews, tours and room service."],
  ["📱", "A live guest page", "No app, no login. Guests scan and tap. Works on any phone."],
  ["🍽️", "Menu and room orders", "Change a price once. Every table sees it. Orders land on your staff screen."],
  ["✦", "Built-in guest agent", "Answers menu and tour questions using your own AI key."],
  ["🎨", "Your brand", "Logo, colours and brand notes applied during setup."],
  ["🔧", "Updates included", "We keep it running. Change anything in your dashboard."],
];

export default function BuyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-xl text-white">◉</span>
        <span className="font-bold">OneQR</span>
        <span className="chip ml-auto px-3 py-1 text-xs muted">one code · everything</span>
      </div>

      <h1 className="mt-10 text-4xl font-bold leading-tight">
        Stop printing five QR codes.
        <span className="muted"> Put one on the table.</span>
      </h1>
      <p className="mt-4 text-lg muted">
        Your guests get a clean mobile page with your menu, room ordering, payment, local tours, reviews and a way to message you. You get one QR to print and a dashboard that updates it all.
      </p>

      <section className="card mt-8 p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">OneQR</h2>
            <p className="mt-1 text-sm muted">Setup + monthly care. Nothing to install.</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">$99</div>
            <div className="text-sm muted">one-time setup · then $29/mo</div>
          </div>
        </div>
        <Link href="/onboard" className="btn-primary mt-6 block px-5 py-4 text-center">Buy OneQR — start setup</Link>
        <p className="mt-2 text-center text-xs muted">Takes about five minutes. No code, no downloads.</p>
      </section>

      <h2 className="mt-12 text-xl font-bold">What you get</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {includes.map(([icon, title, desc]) => (
          <div key={title} className="card p-5">
            <div className="text-2xl">{icon}</div>
            <h3 className="mt-2 font-semibold">{title}</h3>
            <p className="mt-1 text-sm muted">{desc}</p>
          </div>
        ))}
      </div>

      <section className="card mt-10 p-6">
        <h2 className="text-xl font-bold">How you get it and use it</h2>
        <ol className="mt-4 space-y-4">
          <li><span className="font-semibold">1. Buy.</span> <span className="muted">Click above, enter your business details and pay.</span></li>
          <li><span className="font-semibold">2. Set up in minutes.</span> <span className="muted">Upload your logo, paste your menu, choose your buttons. Your page is live immediately.</span></li>
          <li><span className="font-semibold">3. Print one QR.</span> <span className="muted">Put it on every table. Guests scan it. Orders arrive on your staff screen.</span></li>
          <li><span className="font-semibold">4. Manage it.</span> <span className="muted">Sign in any time to change prices, brand or buttons.</span></li>
        </ol>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/onboard" className="btn-primary px-5 py-3">Start setup</Link>
          <Link href="/admin/login" className="btn-ghost px-5 py-3">Already bought? Sign in</Link>
        </div>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-xl font-bold">Want us to do it for you?</h2>
        <p className="mt-2 text-sm muted">Send us your menu and brand guide. We build it, print the table cards and keep it updated. $249 setup + $79/mo.</p>
        <a href="mailto:merqato.digital@gmail.com?subject=OneQR%20done-for-you" className="btn-ghost mt-4 inline-block px-5 py-3">Contact us</a>
      </section>

      <p className="mt-10 text-center text-xs muted">OneQR · one code, everything</p>
    </main>
  );
}
