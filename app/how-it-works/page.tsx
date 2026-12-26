import { Metadata } from "next";
import HowItWorksPage from "@/components/HowItWorksPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "How Our Upholstery Process Works",
  description:
    "Eight careful steps from stripped frame to finished piece, plus guidance on fabric selection, yardage, and pickup or delivery for the Whitman workshop.",
  path: "/how-it-works",
});

export default function Page() {
  return <HowItWorksPage />;
}