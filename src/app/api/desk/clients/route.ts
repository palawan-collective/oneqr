import { guard, json } from "@/lib/api";
import { isDesk } from "@/lib/desk";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return guard(async () => {
    if (!(await isDesk())) return json({ error: "unauthorized" }, 401);
    const venues = await prisma.venue.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { tables: true, menuItems: true } } },
    });
    return json({
      clients: venues.map((v) => ({
        id: v.id,
        name: v.name,
        slug: v.slug,
        tables: v._count.tables,
        items: v._count.menuItems,
        logoUrl: v.logoUrl,
        onboarded: v.onboarded,
        hub: `/q/${v.slug}?table=1`,
        menu: `/m/${v.slug}?table=1`,
      })),
    });
  });
}
