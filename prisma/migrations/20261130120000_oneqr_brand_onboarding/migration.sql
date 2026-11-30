-- OneQR owned layer: branding, single-code hub and onboarding state.
ALTER TABLE "venues" ADD COLUMN "logoUrl" TEXT;
ALTER TABLE "venues" ADD COLUMN "brandJson" TEXT NOT NULL DEFAULT '{}';
ALTER TABLE "venues" ADD COLUMN "aiKey" TEXT;
ALTER TABLE "venues" ADD COLUMN "toursUrl" TEXT;
ALTER TABLE "venues" ADD COLUMN "reviewsUrl" TEXT;
ALTER TABLE "venues" ADD COLUMN "featureTours" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "venues" ADD COLUMN "featureReviews" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "venues" ADD COLUMN "featureAgent" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "venues" ADD COLUMN "onboarded" BOOLEAN NOT NULL DEFAULT false;
