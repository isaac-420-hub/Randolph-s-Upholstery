import { Metadata } from "next";
import FreeEstimatePage from "@/components/FreeEstimatePage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Request a Free Upholstery Estimate",
  description:
    "Four quick steps: describe your furniture, upload up to five photos, choose fabric and pickup options, then send your contact details to the workshop.",
  path: "/free-estimate",
});

export default function Page() {
  return <FreeEstimatePage />;
}