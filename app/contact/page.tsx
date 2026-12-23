import ContactPage from "@/components/ContactPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | Randolph's Upholstery & Interiors | Whitman, MA",
  description:
    "Visit, call or email Randolph's Upholstery & Interiors at 573 Washington Street, Whitman, MA 02382 — see today's shop hours, get directions, or send a message.",
};

export default function Page() {
  return <ContactPage />;
}