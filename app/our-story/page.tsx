import OurStoryPage from "@/components/OurStoryPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Story | Randolph's Upholstery & Interiors | Whitman, MA",
  description:
    "Since 1973, Randolph's Upholstery & Interiors has been family-run. Read about Randy Randolph's training, the business journey from Randolph to Whitman, and the workshop today.",
};

export default function Page() {
  return <OurStoryPage />;
}