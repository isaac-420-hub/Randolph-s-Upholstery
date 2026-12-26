import { Metadata } from "next";
import ContactPage from "@/components/ContactPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact the Workshop — 781-447-3111",
  description:
    "Visit 573 Washington Street, Whitman MA, call 781-447-3111 or toll-free 800-504-7771, email rui599@verizon.net. See today's shop hours and directions.",
  path: "/contact",
});

export default function Page() {
  return <ContactPage />;
}