import { Metadata } from "next";
import ServicesPage from "@/components/ServicesPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Upholstery & Restoration Services | Whitman, MA",
  description:
    "Six hand-built services from Randolph's workshop: furniture reupholstery, antique restoration, custom pieces, cushions, marine upholstery and window treatments.",
  path: "/services",
});

export default function Page() {
  return <ServicesPage />;
}