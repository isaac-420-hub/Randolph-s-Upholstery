import HowItWorksPage from "@/components/HowItWorksPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How Upholstery Restoration Works | Randolph's | Whitman, MA",
  description:
    "See the eight-step upholstery restoration process at Randolph's in Whitman, MA — from stripping old fabric to final inspection, plus pickup and delivery.",
};

export default function Page() {
  return <HowItWorksPage />;
}