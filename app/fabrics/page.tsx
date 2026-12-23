import FabricsPage from "@/components/FabricsPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fabric Finder & Yardage Estimator | Randolph's | Whitman, MA",
  description:
    "Browse brocade, damask, mohair, velvet, linen, chenille and Sunbrella by style and use, then estimate fabric yardage for your piece in Whitman, MA.",
};

export default function Page() {
  return <FabricsPage />;
}