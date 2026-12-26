import { Metadata } from "next";
import RandolphsHero from "@/components/RandolphsHero";
import { HomeSections } from "@/components/HomeSections";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Furniture Upholstery & Antique Restoration in Whitman, MA",
  description:
    "Randolph's Upholstery restores and reupholsters furniture by hand in Whitman, MA. Sofas, chairs, antiques, cushions, marine and window treatments since 1973.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <RandolphsHero />
      <HomeSections />
    </>
  );
}