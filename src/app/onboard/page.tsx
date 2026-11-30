import type { Metadata } from "next";
import OnboardClient from "./onboard-client";

export const metadata: Metadata = {
  title: "Set up your OneQR | OneQR",
  description: "One code for your menu, room orders, payments, tours, reviews and guest messages.",
};

export default function OnboardPage() {
  return <OnboardClient />;
}
