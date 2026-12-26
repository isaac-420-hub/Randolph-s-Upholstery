import type { Metadata } from "next";
import { BUSINESS, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * Guaranteed-valid absolute base URL.
 * Always a string; falls back to a placeholder domain if SITE_URL is missing,
 * empty, or malformed — so `new URL(...)` can never throw at build/run time.
 */
const SITE_BASE: string = (() => {
  const raw = String(SITE_URL ?? "").trim().replace(/\/+$/, "");
  if (!raw) return "https://randolphs-upholstery.example";
  try {
    return new URL(raw).origin;
  } catch {
    return "https://randolphs-upholstery.example";
  }
})();

type SeoInput = {
  /** Page title (keep under 60 characters where possible) */
  title: string;
  /** Meta description (140–160 characters) */
  description: string;
  /** Path without trailing slash, e.g. "/services" */
  path?: string;
  /** Override the default Open Graph image */
  image?: string;
};

/**
 * Build a full Next.js Metadata object for any public page.
 * - Unique title + description
 * - Canonical URL (no query-string duplication issues)
 * - Open Graph + Twitter card
 * - Consistent site name & locale
 */
export function buildPageMetadata({
  title,
  description,
  path = "/",
  image,
}: SeoInput): Metadata {
  const url = `${SITE_BASE}${path === "/" ? "" : path}`;
  const ogImage = image ?? `${SITE_BASE}/og-image.jpg`;

  return {
    title: {
      default: title,
      template: `%s | ${SITE_NAME}`,
    },
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

/**
 * LocalBusiness JSON-LD schema — single source of truth from BUSINESS data.
 * Injected once in app/layout.tsx on every page.
 */
export function buildLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_BASE}/#business`,
    name: BUSINESS.name,
    image: `${SITE_BASE}/og-image.jpg`,
    url: SITE_BASE,
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: "573 Washington Street",
      addressLocality: "Whitman",
      addressRegion: "MA",
      postalCode: "02382",
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 42.0836,
      longitude: -70.9398,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "10:00",
        closes: "17:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "10:00",
        closes: "15:00",
      },
    ],
    sameAs: [],
  };
}

/** Root metadata shared by every page that doesn't override it. */
export const DEFAULT_ROOT_METADATA: Metadata = {
  metadataBase: new URL(SITE_BASE),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: SITE_BASE,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ["/og-image.jpg"],
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: ["/favicon.ico"],
  },
  manifest: "/site.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};