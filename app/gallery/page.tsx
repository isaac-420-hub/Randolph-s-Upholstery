import GalleryPage from "@/components/GalleryPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Before & After Gallery | Randolph's Upholstery | Whitman, MA",
  description:
    "Browse sample before-and-after upholstery comparisons by category — chairs, sofas, antiques, cushions and window treatments — in Whitman, Massachusetts.",
};

export default function Page() {
  return <GalleryPage />;
}