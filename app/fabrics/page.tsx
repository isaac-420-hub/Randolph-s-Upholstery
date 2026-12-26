import { Metadata } from "next";
import FabricsPage from "@/components/FabricsPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Fabric Finder & Yardage Estimator",
  description:
    "Browse brocade, damask, mohair, velvet, linen, chenille and Sunbrella fabrics by style and use, then estimate yardage for your sofa, chair or cushions.",
  path: "/fabrics",
});

export default function Page() {
  return <FabricsPage />;
}