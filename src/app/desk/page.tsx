import type { Metadata } from "next";
import DeskClient from "./desk-client";

export const metadata: Metadata = {
  title: "OneQR Desk | operator console",
  description: "Set up a client in two minutes.",
};

export default function DeskPage() {
  return <DeskClient />;
}
