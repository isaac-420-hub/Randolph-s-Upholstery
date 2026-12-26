import { Metadata } from "next";
import GalleryPage from "@/components/GalleryPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Before & After Upholstery Gallery",
  description:
    "Interactive before and after comparisons of chairs, sofas, antiques, cushions and window treatments. Drag the slider to see each transformation.",
  path: "/gallery",
});

export default function Page() {
  return <GalleryPage />;
}