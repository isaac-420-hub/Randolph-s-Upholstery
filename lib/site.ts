import { useEffect, useState } from "react";

export const NAV = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Fabrics", href: "/fabrics" },
  { label: "Gallery", href: "/gallery" },
  { label: "Our Story", href: "/our-story" },
  { label: "Contact", href: "/contact" },
] as const;

export const ESTIMATE_HREF = "/free-estimate";

export const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap";

export const BUSINESS = {
  name: "Randolph's Upholstery & Interiors",
  tagline: "Whitman, Massachusetts",
  address: "573 Washington Street, Whitman, MA 02382",
  phone: "781-447-3111",
  phoneHref: "tel:+17814473111",
  tollFree: "800-504-7771",
  tollFreeHref: "tel:+18005047771",
  email: "rui599@verizon.net",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=573+Washington+Street,+Whitman,+MA+02382",
  timeZone: "America/New_York",
  /** [openMin, closeMin) shop-local minutes; index 0 = Sunday; null = closed.
   *  Hours per current website; one directory differs → [Confirm with client]. */
  hours: [
    null,
    null,
    [600, 1020],
    [600, 1020],
    [600, 1020],
    [600, 1020],
    [600, 900],
  ] as ReadonlyArray<readonly [number, number] | null>,
};

const DAY_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export type OpenStatus = { isOpen: boolean; pill: "Open now" | "Closed"; detail: string; ariaLabel: string };

/** Shop wall clock via Intl + timeZone — correct from any viewer zone (Tokyo test). */
function shopNow(now: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: BUSINESS.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    day: WEEKDAY_INDEX[get("weekday")] ?? 0,
    minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")),
  };
}

function fmtTime(min: number): string {
  const h24 = Math.floor(min / 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(min % 60).padStart(2, "0")} ${h24 >= 12 ? "pm" : "am"}`;
}

/** Tue 12:00 ET → open, closes 5:00 pm · Sat 15:30 ET → closed, opens Tuesday
 *  10:00 am (skips Sun+Mon) · Mon 09:00 ET → opens tomorrow 10:00 am. */
export function getOpenStatus(now: Date = new Date()): OpenStatus {
  const { day, minutes } = shopNow(now);
  const today = BUSINESS.hours[day];
  if (today && minutes >= today[0] && minutes < today[1]) {
    const detail = `closes at ${fmtTime(today[1])}`;
    return { isOpen: true, pill: "Open now", detail, ariaLabel: `Open now – ${detail}` };
  }
  for (let offset = 0; offset <= 7; offset++) {
    const d = (day + offset) % 7;
    const range = BUSINESS.hours[d];
    if (!range) continue;
    if (offset === 0 && minutes >= range[0]) continue;
    const when = offset === 0 ? "today" : offset === 1 ? "tomorrow" : DAY_FULL[d];
    const detail = `opens ${when} at ${fmtTime(range[0])}`;
    return { isOpen: false, pill: "Closed", detail, ariaLabel: `Closed – ${detail}` };
  }
  return { isOpen: false, pill: "Closed", detail: "hours [Confirm with client]", ariaLabel: "Closed" };
}

/** Single shared hook: header, footer, hero and Contact all reuse this. */
export function useOpenStatus(): OpenStatus | null {
  const [status, setStatus] = useState<OpenStatus | null>(null);
  useEffect(() => {
    const tick = () => setStatus(getOpenStatus(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return status;
}