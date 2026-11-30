import { notFound } from "next/navigation";
import { tableToken } from "@/lib/guest";
import { tj } from "@/lib/i18n";
import { getVenueBySlug } from "@/lib/repo";
import HubClient from "./hub-client";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ table?: string }>;
};

export default async function HubPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const venue = await getVenueBySlug(slug);
  if (!venue) notFound();

  const table = Math.min(500, Math.max(1, parseInt(String(sp.table ?? "1"), 10) || 1));
  const token = tableToken(slug, table);
  let brand: { primary?: string; accent?: string; font?: string } = {};
  try {
    brand = JSON.parse(venue.brandJson);
  } catch {}

  return (
    <HubClient
      data={{
        slug,
        name: venue.name,
        logoUrl: venue.logoUrl,
        primary: brand.primary || venue.themePrimary,
        welcome: tj(venue.welcomeJson, venue.defaultLang),
        table,
        token,
        whatsapp: venue.whatsapp,
        toursUrl: venue.toursUrl,
        reviewsUrl: venue.reviewsUrl,
        features: {
          menu: true,
          waiter: venue.featureWaiter,
          bill: venue.featureBill,
          order: venue.featureOrdering,
          pay: venue.featurePayments,
          tours: venue.featureTours,
          reviews: venue.featureReviews,
          agent: venue.featureAgent,
        },
      }}
    />
  );
}
