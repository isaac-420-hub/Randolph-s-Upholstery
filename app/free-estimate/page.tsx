import FreeEstimatePage from "@/components/FreeEstimatePage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Estimate Request | Randolph's Upholstery | Whitman, MA",
  description:
    "Request a free upholstery estimate in four steps — furniture details, up to five photos, fabric and pickup options, then your contact info in Whitman, MA.",
};

export default function Page() {
  return <FreeEstimatePage />;
}