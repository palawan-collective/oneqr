import { guard, json } from "@/lib/api";
import { ipLimit } from "@/lib/guest";
import { tj } from "@/lib/i18n";
import { getVenueBySlug, listCategories, listItems } from "@/lib/repo";

export const dynamic = "force-dynamic";

/**
 * The built-in agent. The owner's AI key stays on the server and is never sent
 * to the browser. The model answers from the live menu and venue facts only.
 */
export async function POST(req: Request) {
  return guard(async () => {
    const limited = ipLimit(req, "agent", 20);
    if (limited) return limited;

    const body = (await req.json()) as { slug?: string; message?: string; table?: number };
    const slug = typeof body.slug === "string" ? body.slug : "";
    const message = typeof body.message === "string" ? body.message.trim().slice(0, 1000) : "";
    if (!slug || !message) return json({ error: "bad_request" }, 400);

    const venue = await getVenueBySlug(slug);
    if (!venue) return json({ error: "not_found" }, 404);
    if (!venue.featureAgent) return json({ error: "agent_off" }, 403);
    if (!venue.aiKey) return json({ error: "no_ai_key", hint: "Add an API key in Settings." }, 400);

    const [categories, items] = await Promise.all([listCategories(venue.id), listItems(venue.id)]);
    const menu = items
      .slice(0, 80)
      .map((i) => `${tj(i.nameJson, "en")} — ${(i.priceMinor / 100).toFixed(2)} ${venue.currency}${i.available ? "" : " (unavailable)"}`)
      .join("\n");

    const system = [
      `You are the friendly on-site assistant for ${venue.name}.`,
      "Answer briefly and practically. Use only the facts below. Never invent a price, dish or policy.",
      `Table: ${body.table || "unknown"}. Currency: ${venue.currency}.`,
      `Welcome note: ${tj(venue.welcomeJson, "en")}`,
      `Hours: ${venue.hours || "not provided"}. Phone: ${venue.phone || "not provided"}.`,
      `Local tours: ${venue.toursUrl || "not provided"}. Reviews: ${venue.reviewsUrl || "not provided"}.`,
      "If a guest wants food, tell them to tap Order to room. If they need a person, say staff has been notified and they can tap Guest relations.",
      "If you do not know, say so and offer to connect them with staff.",
      `Live menu:\n${menu || "No menu items yet."}`,
      `Categories: ${categories.map((c) => tj(c.nameJson, "en")).join(", ") || "none"}.`,
    ].join("\n");

    const base = process.env.AI_BASE_URL || "https://openrouter.ai/api/v1";
    const model = process.env.AI_MODEL || "openai/gpt-4o-mini";
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${venue.aiKey}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: message },
        ],
        max_tokens: 250,
        temperature: 0.3,
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error("[oneqr] AI provider", res.status, detail.slice(0, 300));
      return json({ error: "ai_provider_failed" }, 502);
    }
    const out = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const reply = out.choices?.[0]?.message?.content?.trim();
    return json({ reply: reply || "Sorry, I could not answer that. Please try again." });
  });
}
