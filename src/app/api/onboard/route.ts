import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { guard, json } from "@/lib/api";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ipLimit } from "@/lib/guest";
import { packJson } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Body = {
  name?: string;
  slug?: string;
  email?: string;
  password?: string;
  tableCount?: number;
  logoDataUrl?: string;
  welcome?: string;
  brand?: { primary?: string; accent?: string; font?: string; notes?: string };
  flags?: Record<string, boolean>;
  toursUrl?: string;
  reviewsUrl?: string;
  whatsapp?: string;
  aiKey?: string;
  menuLines?: string;
};

function str(v: unknown, max = 2000): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/** OneQR setup: creates the venue, its owner, its tables and its brand in one call. */
export async function POST(req: Request) {
  return guard(async () => {
    const limited = ipLimit(req, "onboard", 10);
    if (limited) return limited;

    const b = (await req.json()) as Body;
    const name = str(b.name, 80);
    const slug = str(b.slug, 40).toLowerCase();
    const email = str(b.email, 120).toLowerCase();
    const password = typeof b.password === "string" ? b.password : "";
    const tableCount = Math.min(200, Math.max(1, Number(b.tableCount) || 1));

    if (name.length < 2) return json({ error: "name_required" }, 400);
    if (!/^[a-z0-9-]{2,40}$/.test(slug)) return json({ error: "bad_slug" }, 400);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "bad_email" }, 400);
    if (password.length < 8) return json({ error: "weak_password" }, 400);

    const [slugTaken, emailTaken] = await Promise.all([
      prisma.venue.findUnique({ where: { slug } }),
      prisma.user.findUnique({ where: { email } }),
    ]);
    if (slugTaken) return json({ error: "slug_taken" }, 400);
    if (emailTaken) return json({ error: "email_taken" }, 400);

    // The wizard downscales the logo in the browser, so this stays small.
    let logoUrl: string | null = null;
    const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(str(b.logoDataUrl, 2_500_000));
    if (match) {
      const buffer = Buffer.from(match[2], "base64");
      if (buffer.length > 0 && buffer.length <= 1_500_000) {
        const ext = match[1] === "jpeg" ? "jpg" : match[1];
        const dir = path.join(process.cwd(), "public", "uploads");
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, `${slug}-logo.${ext}`), buffer);
        logoUrl = `/uploads/${slug}-logo.${ext}`;
      }
    }

    const brand = b.brand ?? {};
    const primary = /^#[0-9a-fA-F]{6}$/.test(str(brand.primary)) ? str(brand.primary) : "#0f766e";
    const accent = /^#[0-9a-fA-F]{6}$/.test(str(brand.accent)) ? str(brand.accent) : "#f59e0b";
    const flags = b.flags ?? {};
    const welcome = str(b.welcome, 300) || `Welcome to ${name}! Scan once, everything you need is here.`;

    const venue = await prisma.$transaction(async (tx) => {
      const v = await tx.venue.create({
        data: {
          slug,
          name,
          welcomeJson: packJson({ en: welcome, tl: welcome }),
          currency: "PHP",
          languages: "en,tl",
          defaultLang: "en",
          themePrimary: primary,
          themeMode: "auto",
          featureWaiter: flags.featureWaiter !== false,
          featureBill: flags.featureBill !== false,
          featureOrdering: flags.featureOrdering !== false,
          featurePayments: flags.featurePayments !== false,
          featureTours: flags.featureTours !== false,
          featureReviews: flags.featureReviews !== false,
          featureAgent: flags.featureAgent === true,
          paymentProvider: "mock",
          logoUrl,
          brandJson: JSON.stringify({
            primary,
            accent,
            font: str(brand.font, 60) || "system",
            notes: str(brand.notes, 2000),
          }),
          aiKey: str(b.aiKey, 300) || null,
          toursUrl: str(b.toursUrl, 500) || null,
          reviewsUrl: str(b.reviewsUrl, 500) || null,
          whatsapp: str(b.whatsapp, 40) || null,
          onboarded: true,
        },
      });
      const u = await tx.user.create({
        data: { email, passwordHash: hashPassword(password), name, role: "owner", venueId: v.id },
      });
      await tx.table.createMany({
        data: Array.from({ length: tableCount }, (_, i) => ({ venueId: v.id, number: i + 1 })),
      });

      // "Dish name, 250" lines become a real menu. This is what the operator
      // pastes when a client sends a photo or spreadsheet of their menu.
      const lines = str(b.menuLines, 20_000)
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const parsed = lines
        .map((line) => /^(.+?)\s*[,:]\s*([0-9]+(?:\.[0-9]{1,2})?)\s*$/.exec(line))
        .filter((m): m is RegExpExecArray => Boolean(m));
      if (parsed.length) {
        const category = await tx.category.create({
          data: { venueId: v.id, nameJson: packJson({ en: "Menu", tl: "Menu" }), sort: 0 },
        });
        await tx.menuItem.createMany({
          data: parsed.map((m, i) => ({
            venueId: v.id,
            categoryId: category.id,
            nameJson: packJson({ en: m[1].trim() }),
            priceMinor: Math.round(Number(m[2]) * 100),
            sort: i,
            available: true,
          })),
        });
      }
      return u;
    });

    await setSessionCookie(venue.id);
    return json({ ok: true, hub: `/q/${slug}`, admin: "/admin", slug });
  });
}
