import { Metadata } from "next";
import OurStoryPage from "@/components/OurStoryPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Our Story — Five Decades of Upholstery",
  description:
    "From Dorchester High School in the 1960s through Randolph, Maryland, and back home to Whitman — how Randy and Elaine built a family workshop.",
  path: "/our-story",
});

export default function Page() {
  return <OurStoryPage />;
}