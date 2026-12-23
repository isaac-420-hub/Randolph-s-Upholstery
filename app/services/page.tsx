import type { Metadata } from "next";
import ServicesPage from "@/components/ServicesPage";

export const metadata: Metadata = {
  title: "Upholstery & Restoration Services | Randolph's | Whitman, MA",
  description:
    "Reupholstery, antique restoration, custom furniture, cushions, marine and commercial upholstery, plus draperies and shades in Whitman, Massachusetts.",
};

export default function Page() {
  return <ServicesPage />;
}