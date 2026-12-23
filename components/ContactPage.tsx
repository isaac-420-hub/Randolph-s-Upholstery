"use client";

/**
 * Randolph's Upholstery & Interiors — Contact page.
 * Contact info (address, both phones, email), shop hours with the current day
 * highlighted and a live Open Now / Closed badge driven by America/New_York,
 * Google Maps embed with a directions link, and a browser-only contact form
 * (name, email, phone with 10-digit check, message). Form drafts are saved to
 * localStorage and restored on reload; the form NEVER transmits anything and
 * makes this fact obvious on submission. Final CTA uses an inline background
 * image so it renders correctly regardless of stylesheet load order.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BUSINESS, useOpenStatus } from "@/lib/site";

declare module "react" {
  interface StyleHTMLAttributes<T> { href?: string; precedence?: string }
  interface LinkHTMLAttributes<T> { precedence?: string }
}

/* ------------------------------ data ------------------------------ */

const HOURS: { day: string; open: string; closed?: boolean }[] = [
  { day: "Monday", open: "Closed", closed: true },
  { day: "Tuesday", open: "10:00 AM – 5:00 PM" },
  { day: "Wednesday", open: "10:00 AM – 5:00 PM" },
  { day: "Thursday", open: "10:00 AM – 5:00 PM" },
  { day: "Friday", open: "10:00 AM – 5:00 PM" },
  { day: "Saturday", open: "10:00 AM – 3:00 PM" },
  { day: "Sunday", open: "Closed", closed: true },
];

const MAP_SRC =
  "https://maps.google.com/maps?q=573+Washington+Street,+Whitman,+MA+02382&t=&z=16&ie=UTF8&iwloc=&output=embed";
const DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=573+Washington+Street,+Whitman,+MA+02382";
const IMG_CTA = "images/Home/img-cta.webp";

const DRAFT_KEY = "rui-contact-draft";
const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap";

type Draft = { name: string; email: string; phone: string; message: string };

/* ------------------------------ icons ------------------------------ */

function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const c = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
  switch (name) {
    case "pin": return (<svg className={className} {...c}><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>);
    case "phone": return (<svg className={className} {...c}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" /></svg>);
    case "mail": return (<svg className={className} {...c}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>);
    case "clock": return (<svg className={className} {...c}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
    case "directions": return (<svg className={className} {...c}><path d="M3 11l19-8-8 19-2-8Z" /></svg>);
    case "check": return (<svg className={className} {...c}><path d="m5 12 5 5L20 7" /></svg>);
    case "alert": return (<svg className={className} {...c}><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4" /><path d="M12 17h.01" /></svg>);
    case "info": return (<svg className={className} {...c}><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></svg>);
    case "spark": return (<svg className={className} {...c}><path d="M12 3v4" /><path d="M12 17v4" /><path d="M3 12h4" /><path d="M17 12h4" /><path d="m5.6 5.6 2.8 2.8" /><path d="m15.6 15.6 2.8 2.8" /><path d="m5.6 18.4 2.8-2.8" /><path d="m15.6 8.4 2.8-2.8" /></svg>);
    case "stitch": return (<svg className={className} {...c}><path d="M4 20 20 4" /><circle cx="5" cy="19" r="2" /></svg>);
    case "reset": return (<svg className={className} {...c}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>);
    case "arrow": return (<svg className={className} {...c}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
    default: return null;
  }
}

/* ------------------------------ hooks ------------------------------ */

function useReveal<T extends HTMLElement>(): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { setV(true); io.disconnect(); } }),
      { threshold: 0.06, rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, v];
}

/** Returns the full English day name currently in America/New_York — used to
 *  highlight the "today" row. Starts empty to avoid SSR/client mismatch,
 *  then computes on mount and re-reads once a minute. */
function useTodayInShop(): string {
  const [today, setToday] = useState<string>("");
  useEffect(() => {
    const tick = () => setToday(new Intl.DateTimeFormat("en-US", {
      timeZone: BUSINESS.timeZone, weekday: "long",
    }).format(new Date()));
    tick();
    const id = window.setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, []);
  return today;
}

/* ------------------------------ open-now badge ------------------------------ */

function OpenBadge() {
  const status = useOpenStatus();
  const state = status === null ? "idle" : status.isOpen ? "open" : "closed";
  const pill =
    state === "open" ? "ct-pill--open"
      : state === "closed" ? "ct-pill--closed"
      : "ct-pill--idle";
  return (
    <span className="ct-badge" title={status?.ariaLabel ?? "Checking shop hours"}>
      <span className={`ct-pill ${pill}`} aria-label={status?.ariaLabel ?? "Checking shop hours"}>
        <span aria-hidden className={`ct-dot ct-dot--${state}`} />
        {status === null ? "Checking hours…" : status.pill}
      </span>
      {status && <span className="ct-badge-detail">– {status.detail}</span>}
    </span>
  );
}

/* ------------------------------ hero ------------------------------ */

function ContactHero() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="ct-hero">
      <div aria-hidden className="ct-glow ct-glow--brass" />
      <div aria-hidden className="ct-glow ct-glow--wine" />
      <div className="ct-inner ct-hero-in">
        <div className={`ct-hero-copy ${v ? "ct-reveal" : ""}`}>
          <p className="ct-eyebrow"><span aria-hidden className="ct-stitch" /> Get in Touch <span aria-hidden className="ct-stitch" /></p>
          <h1 className="ct-h1">Visit the Workshop, <em>Call, or Write</em></h1>
          <p className="ct-hero-sub">
            We answer every question ourselves — no call centre, no voicemail
            maze. Drop by during opening hours, call from the list below, or
            send a short message with photos of your piece.
          </p>
          <div className="ct-cta-row">
            <a href={`tel:${BUSINESS.phone.replace(/\D/g, "")}`} className="ct-btn-p">
              <Icon name="phone" className="w-4 h-4" /> Call {BUSINESS.phone}
            </a>
            <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="ct-btn-g">
              <Icon name="directions" className="w-4 h-4" /> Get directions
            </a>
          </div>
          <div className="ct-hero-trust">
            <span>573 Washington Street</span>
            <span aria-hidden className="ct-diamond">◆</span>
            <span>Whitman, MA 02382</span>
            <span aria-hidden className="ct-diamond">◆</span>
            <OpenBadge />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ contact info cards ------------------------------ */

function ContactInfoCards() {
  const [ref, v] = useReveal<HTMLElement>();
  const cards = [
    { icon: "pin", label: "Visit us", title: "Workshop address",
      body: (<address className="ct-card-addr">573 Washington Street<br />Whitman, MA 02382</address>),
      cta: (<a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="ct-card-link">
              <Icon name="directions" className="w-3.5 h-3.5" /> Open in Google Maps</a>) },
    { icon: "phone", label: "Local", title: "Call the workshop",
      body: (<><a href={`tel:${BUSINESS.phone.replace(/\D/g, "")}`} className="ct-card-big">{BUSINESS.phone}</a>
             <p className="ct-card-note">During opening hours</p></>),
      cta: (<a href={`tel:${BUSINESS.phone.replace(/\D/g, "")}`} className="ct-card-link">
              <Icon name="phone" className="w-3.5 h-3.5" /> Place a call</a>) },
    { icon: "phone", label: "Toll-free", title: "Call free, anywhere in the US",
      body: (<><a href={`tel:${BUSINESS.tollFree.replace(/\D/g, "")}`} className="ct-card-big">{BUSINESS.tollFree}</a>
             <p className="ct-card-note">Same opening hours</p></>),
      cta: (<a href={`tel:${BUSINESS.tollFree.replace(/\D/g, "")}`} className="ct-card-link">
              <Icon name="phone" className="w-3.5 h-3.5" /> Place a call</a>) },
    { icon: "mail", label: "Write to us", title: "Email the shop",
      body: (<><a href={`mailto:${BUSINESS.email}`} className="ct-card-big ct-card-big--small">{BUSINESS.email}</a>
             <p className="ct-card-note">We reply to every real enquiry</p></>),
      cta: (<a href={`mailto:${BUSINESS.email}`} className="ct-card-link">
              <Icon name="mail" className="w-3.5 h-3.5" /> Start an email</a>) },
  ];
  return (
    <section ref={ref} className="ct-section">
      <div className="ct-inner">
        <div className={`ct-head ${v ? "ct-reveal" : ""}`}>
          <p className="ct-eyebrow ct-eyebrow--center">Four ways to reach us</p>
          <h2 className="ct-h2">Contact Information</h2>
        </div>
        <div className="ct-grid">
          {cards.map((c, i) => (
            <div key={c.title} className={`ct-card ${v ? "ct-reveal" : ""}`} style={{ animationDelay: `${i * 0.08}s` }}>
              <span className="ct-card-icon"><Icon name={c.icon} className="w-5 h-5" /></span>
              <p className="ct-card-label">{c.label}</p>
              <h3 className="ct-card-title">{c.title}</h3>
              <div className="ct-card-body">{c.body}</div>
              {c.cta}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ hours ------------------------------ */

function ShopHours() {
  const [ref, v] = useReveal<HTMLElement>();
  const today = useTodayInShop();
  return (
    <section ref={ref} className="ct-section ct-section--alt">
      <div className="ct-inner ct-hours-in">
        <div className={`ct-hours-copy ${v ? "ct-reveal" : ""}`}>
          <p className="ct-eyebrow">When we're here</p>
          <h2 className="ct-h2">Shop Hours</h2>
          <p className="ct-body">
            Drop in during open hours or call ahead — we are happy to talk
            through your piece in person.
          </p>
          <div className="ct-hours-badge"><OpenBadge /></div>
          <p className="ct-hours-note">Hours [Confirm with client]</p>
          <p className="ct-hours-timezone">
            <Icon name="clock" className="w-4 h-4" /> Times shown in {BUSINESS.timeZone.replace("_", " ")}
          </p>
        </div>
        <div className={`ct-hours-table ${v ? "ct-reveal" : ""}`} style={{ animationDelay: "0.15s" }}>
          <ul>
            {HOURS.map((h) => (
              <li key={h.day} className={`ct-hours-row ${h.closed ? "ct-hours-row--closed" : ""} ${today === h.day ? "ct-hours-row--today" : ""}`}>
                <span className="ct-hours-day">
                  <span className="ct-hours-dot" aria-hidden />
                  {h.day}
                  {today === h.day && <span className="ct-hours-today">Today</span>}
                </span>
                <span className="ct-hours-val">{h.open}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ map ------------------------------ */

function MapSection() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="ct-section">
      <div className="ct-inner">
        <div className={`ct-head ${v ? "ct-reveal" : ""}`}>
          <p className="ct-eyebrow ct-eyebrow--center">Find the workshop</p>
          <h2 className="ct-h2">Directions &amp; Map</h2>
          <p className="ct-sub">
            We are on Washington Street in Whitman, Massachusetts. Tap the
            button below to open turn-by-turn directions in Google Maps.
          </p>
        </div>
        <div className={`ct-map-wrap ${v ? "ct-reveal" : ""}`} style={{ animationDelay: "0.1s" }}>
          <iframe
            title="Google map showing Randolph's Upholstery & Interiors, 573 Washington Street, Whitman, MA 02382"
            src={MAP_SRC} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen className="ct-map" />
          <div className="ct-map-actions">
            <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="ct-btn-p">
              <Icon name="directions" className="w-4 h-4" /> Get directions
            </a>
            <a href={`tel:${BUSINESS.phone.replace(/\D/g, "")}`} className="ct-btn-g">
              <Icon name="phone" className="w-4 h-4" /> Call from the road
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ contact form ------------------------------ */

function ContactForm() {
  const [ref, v] = useReveal<HTMLElement>();
  const [draft, setDraft] = useState<Draft>({ name: "", email: "", phone: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [restored, setRestored] = useState(false);
  const headRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let saved: Draft | null = null;
    try { saved = JSON.parse(window.localStorage.getItem(DRAFT_KEY) ?? "null"); } catch { saved = null; }
    if (saved && (saved.name || saved.email || saved.phone || saved.message)) {
      setDraft(saved); setRestored(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (submitted) return;
    try { window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* private mode */ }
  }, [draft, submitted]);

  useEffect(() => { headRef.current?.focus({ preventScroll: true }); }, [submitted]);

  const set = (k: keyof Draft, val: string) => setDraft((d) => ({ ...d, [k]: val }));
  const digits = (s: string) => s.replace(/\D/g, "");

  const validate = (d: Draft): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!d.name.trim()) e.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = "Please enter a valid email address.";
    if (digits(d.phone).length !== 10) e.phone = "Enter a US phone number with exactly 10 digits.";
    if (!d.message.trim()) e.message = "Please tell us a little about your piece.";
    else if (d.message.length > 1000) e.message = "Message must be 1,000 characters or fewer.";
    return e;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(draft);
    setErrors(errs);
    if (Object.keys(errs).length === 0) setSubmitted(true);
  };

  const reset = () => {
    setDraft({ name: "", email: "", phone: "", message: "" });
    setErrors({}); setSubmitted(false); setRestored(false);
    try { window.localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
  };

  return (
    <section ref={ref} className="ct-section ct-section--alt">
      <div className="ct-inner ct-form-wrap">
        <div className={`ct-head ${v ? "ct-reveal" : ""}`}>
          <p className="ct-eyebrow ct-eyebrow--center">Send a message</p>
          <h2 ref={headRef} tabIndex={-1} className="ct-h2 ct-h2--focus">Tell Us About Your Piece</h2>
          <p className="ct-sub">
            A short description plus any photos you share next is usually enough
            to start. The shop replies directly during opening hours.
          </p>
        </div>

        <div className={`ct-form-card ${v ? "ct-reveal" : ""}`} style={{ animationDelay: "0.1s" }}>
          {restored && !submitted && (
            <p className="ct-notice" role="status">
              <Icon name="info" className="w-4 h-4" />
              Your draft from this device was restored. Nothing has been sent yet.
            </p>
          )}

          {submitted ? (
            <div className="ct-success" role="status">
              <span className="ct-success-icon"><Icon name="check" className="w-8 h-8" /></span>
              <h3 className="ct-h2">Your message is displayed on this concept site</h3>
              <p className="ct-success-text">
                <strong>Nothing was actually sent.</strong> This is a design preview —
                in the live site the shop would receive this message by email and
                reply to you directly.
              </p>
              <dl className="ct-success-summary">
                <div><dt>From</dt><dd>{draft.name || "—"}</dd></div>
                <div><dt>Email</dt><dd>{draft.email || "—"}</dd></div>
                <div><dt>Phone</dt><dd>{draft.phone || "—"}</dd></div>
                <div><dt>Message</dt><dd>{draft.message || "—"}</dd></div>
              </dl>
              <div className="ct-cta-row ct-cta-row--center">
                <button type="button" className="ct-btn-p" onClick={reset}>
                  <Icon name="reset" className="w-4 h-4" /> Send another message
                </button>
                <Link href="/free-estimate" className="ct-btn-g">Start a free estimate</Link>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              {Object.keys(errors).length > 0 && (
                <div className="ct-errors" role="alert">
                  <p className="ct-errors-title"><Icon name="alert" className="w-4 h-4" /> Please fix the following:</p>
                  <ul>{Object.values(errors).map((m) => <li key={m}>{m}</li>)}</ul>
                </div>
              )}
              <div className="ct-grid-2">
                <div className="ct-field">
                  <label className="ct-label" htmlFor="ct-name">Full name</label>
                  <input id="ct-name" className="ct-input" value={draft.name} autoComplete="name"
                    aria-invalid={!!errors.name} aria-describedby={errors.name ? "ct-name-err" : undefined}
                    onChange={(e) => set("name", e.target.value)} />
                  {errors.name && <p className="ct-field-err" id="ct-name-err">{errors.name}</p>}
                </div>
                <div className="ct-field">
                  <label className="ct-label" htmlFor="ct-email">Email</label>
                  <input id="ct-email" type="email" className="ct-input" value={draft.email} autoComplete="email"
                    aria-invalid={!!errors.email} aria-describedby={errors.email ? "ct-email-err" : undefined}
                    onChange={(e) => set("email", e.target.value)} />
                  {errors.email && <p className="ct-field-err" id="ct-email-err">{errors.email}</p>}
                </div>
              </div>
              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-phone">US phone (10 digits)</label>
                <input id="ct-phone" type="tel" className="ct-input" value={draft.phone} autoComplete="tel"
                  placeholder="(555) 555-1234" aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "ct-phone-err ct-phone-hint" : "ct-phone-hint"}
                  onChange={(e) => set("phone", e.target.value)} />
                <p className="ct-field-hint" id="ct-phone-hint">
                  We strip anything except digits — 10 digits are required.
                </p>
                {errors.phone && <p className="ct-field-err" id="ct-phone-err">{errors.phone}</p>}
              </div>
              <div className="ct-field">
                <label className="ct-label" htmlFor="ct-msg">Your message</label>
                <textarea id="ct-msg" className="ct-input ct-textarea" rows={6} maxLength={1000}
                  value={draft.message} aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? "ct-msg-err ct-msg-count" : "ct-msg-count"}
                  placeholder="Describe the piece, what you'd like done, and any timing."
                  onChange={(e) => set("message", e.target.value.slice(0, 1000))} />
                <p id="ct-msg-count" className={`ct-counter ${draft.message.length >= 1000 ? "ct-counter--max" : ""}`} aria-live="polite">
                  {draft.message.length} / 1,000 characters
                </p>
                {errors.message && <p className="ct-field-err" id="ct-msg-err">{errors.message}</p>}
              </div>
              <div className="ct-form-actions">
                <button type="submit" className="ct-btn-p">Send message <Icon name="arrow" className="w-4 h-4" /></button>
                <button type="button" className="ct-btn-ghost" onClick={reset}>
                  <Icon name="reset" className="w-4 h-4" /> Clear
                </button>
              </div>
              <p className="ct-form-disclaimer">
                <Icon name="info" className="w-4 h-4" />
                On this concept site the form does not transmit anything — a
                confirmation panel is shown instead. In the live site your
                message would be sent securely to the shop.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ final CTA with photo background ------------------------------ */

function FinalCTA() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section
      ref={ref}
      className="ct-final"
      style={{
        backgroundImage:
          `linear-gradient(135deg, rgba(29,23,20,.93) 0%, rgba(122,31,43,.78) 50%, rgba(29,23,20,.93) 100%), url("${IMG_CTA}")`,
        backgroundSize: "auto, cover",
        backgroundPosition: "center, center",
        backgroundRepeat: "no-repeat, no-repeat",
      }}
    >
      <div
        aria-hidden
        style={{
          position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.08,
          backgroundImage:
            `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
      <div className={`ct-inner ct-final-in ${v ? "ct-reveal" : ""}`} style={{ position: "relative", zIndex: 2 }}>
        <p className="ct-eyebrow ct-eyebrow--center ct-eyebrow--light"><Icon name="spark" className="w-4 h-4" /> Ready when you are</p>
        <h2 className="ct-h2 ct-h2--light">Prefer to talk through the details?</h2>
        <p className="ct-final-sub">
          Pick up the phone during opening hours or start a free estimate online —
          the workshop replies to every real enquiry.
        </p>
        <div className="ct-cta-row ct-cta-row--center">
          <a href={`tel:${BUSINESS.phone.replace(/\D/g, "")}`} className="ct-btn-light">
            <Icon name="phone" className="w-4 h-4" /> Call {BUSINESS.phone}
          </a>
          <Link href="/free-estimate" className="ct-btn-ghost-light">Start a free estimate</Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ composed page ------------------------------ */

export default function ContactPage() {
  return (
    <>
      <style href="ct-contact-css" precedence="medium">{CSS}</style>
      <link rel="stylesheet" precedence="default" href={FONT_URL} />
      <ContactHero />
      <ContactInfoCards />
      <ShopHours />
      <MapSection />
      <ContactForm />
      <FinalCTA />
    </>
  );
}

/* ------------------------------ styles ------------------------------ */

const CSS = `
:root{
  --ct-burgundy:#7A1F2B; --ct-burgundy-deep:#5E1620; --ct-walnut:#6B4A32;
  --ct-brass:#B98A3E; --ct-brass-soft:#D8B36A; --ct-linen:#FAF6EF; --ct-deep:#1D1714;
  --ct-bg:#241C18;
  --ct-serif:"Playfair Display",Georgia,"Times New Roman",serif;
  --ct-sans:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
}
.ct-inner{max-width:1200px;margin:0 auto;padding:0 20px;position:relative;z-index:2}
@media(min-width:640px){.ct-inner{padding:0 28px}}
@media(min-width:1024px){.ct-inner{padding:0 40px}}

.ct-hero,.ct-section,.ct-final{
  position:relative;overflow:hidden;color:var(--ct-linen);font-family:var(--ct-sans);
  background-color:var(--ct-bg);
  background-image:
    radial-gradient(ellipse 90% 70% at 70% 18%, rgba(185,138,62,.06), transparent 60%),
    radial-gradient(ellipse 70% 60% at 12% 88%, rgba(122,31,43,.12), transparent 65%),
    repeating-linear-gradient(45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    repeating-linear-gradient(-45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    radial-gradient(circle at 48px 48px, rgba(0,0,0,.5) 0 3px, rgba(255,255,255,.04) 4px, transparent 6px);
  background-size:auto,auto,auto,auto,96px 96px;
}
.ct-section{padding:72px 0;scroll-margin-top:130px}
@media(min-width:768px){.ct-section{padding:96px 0}}
.ct-section--alt{background-color:#201814}
.ct-section + .ct-section{border-top:1px solid rgba(185,138,62,.14)}

.ct-glow{position:absolute;border-radius:50%;filter:blur(120px);pointer-events:none;z-index:0}
.ct-glow--brass{top:-140px;right:-10%;width:440px;height:440px;background:rgba(185,138,62,.09)}
.ct-glow--wine{bottom:-22%;left:-8%;width:400px;height:400px;background:rgba(122,31,43,.16)}

.ct-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 14px;font-size:12px;font-weight:600;
  letter-spacing:.26em;text-transform:uppercase;color:var(--ct-brass)}
.ct-eyebrow--center{justify-content:center}
.ct-eyebrow--light{color:rgba(250,246,239,.8)}
.ct-stitch{height:1px;width:44px;flex:none;
  background-image:repeating-linear-gradient(90deg,var(--ct-brass) 0 5px,transparent 5px 10px)}
.ct-h1{margin:0;font-family:var(--ct-serif);font-weight:500;line-height:1.05;
  font-size:clamp(2.2rem,5vw,3.8rem);color:var(--ct-linen)}
.ct-h1 em{display:block;font-style:italic;color:var(--ct-brass-soft)}
.ct-h2{margin:0 0 14px;font-family:var(--ct-serif);font-weight:500;line-height:1.12;
  font-size:clamp(1.7rem,3.4vw,2.5rem);color:var(--ct-linen)}
.ct-h2--light{color:var(--ct-linen)}
.ct-h2--focus:focus-visible{outline:2px solid var(--ct-brass);outline-offset:6px}
.ct-sub{margin:0 auto;max-width:64ch;font-size:15px;line-height:1.7;color:rgba(250,246,239,.72)}
.ct-body{margin:0;font-size:15px;line-height:1.7;color:rgba(250,246,239,.72)}
.ct-head{text-align:center;max-width:760px;margin:0 auto 40px}

.ct-cta-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}
.ct-cta-row--center{justify-content:center}
.ct-btn-p,.ct-btn-g,.ct-btn-light,.ct-btn-ghost-light,.ct-btn-ghost{display:inline-flex;align-items:center;gap:8px;justify-content:center;
  min-height:48px;padding:0 22px;border-radius:10px;font-size:15px;font-weight:600;text-decoration:none;
  border:0;cursor:pointer;transition:transform .25s,box-shadow .25s,filter .25s,background .25s,border-color .25s,opacity .25s}
.ct-btn-p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--ct-linen);
  box-shadow:0 10px 26px -12px rgba(122,31,43,.9)}
.ct-btn-p:hover{transform:translateY(-2px);filter:brightness(1.12)}
.ct-btn-g{border:1px solid rgba(185,138,62,.55);color:var(--ct-linen);background:transparent}
.ct-btn-g:hover{background:rgba(185,138,62,.12);border-color:var(--ct-brass);transform:translateY(-2px)}
.ct-btn-light{background:var(--ct-linen);color:var(--ct-burgundy);box-shadow:0 10px 26px -12px rgba(0,0,0,.5)}
.ct-btn-light:hover{transform:translateY(-2px);filter:brightness(1.05)}
.ct-btn-ghost-light{border:1px solid rgba(250,246,239,.4);color:var(--ct-linen);background:transparent}
.ct-btn-ghost-light:hover{background:rgba(250,246,239,.1);border-color:var(--ct-linen)}
.ct-btn-ghost{border:1px solid rgba(250,246,239,.3);color:rgba(250,246,239,.8);background:transparent}
.ct-btn-ghost:hover{background:rgba(250,246,239,.08);color:var(--ct-linen)}

.ct-reveal{opacity:0;transform:translateY(26px);animation:ct-fade-up .8s cubic-bezier(.22,.61,.36,1) forwards}
@keyframes ct-fade-up{to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.ct-reveal{animation:none;opacity:1;transform:none}}

/* hero */
.ct-hero{padding:72px 0 80px}
@media(min-width:768px){.ct-hero{padding:96px 0 100px}}
.ct-hero-copy{max-width:760px}
.ct-hero-sub{margin:22px 0 0;max-width:56ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.75)}
.ct-hero-trust{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin:28px 0 0;
  font-size:13px;letter-spacing:.1em;color:rgba(250,246,239,.8)}
.ct-diamond{color:var(--ct-brass);font-size:12px}

/* open badge */
.ct-badge{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px}
.ct-pill{display:inline-flex;align-items:center;gap:8px;min-height:28px;padding:4px 14px;border-radius:999px;
  font-size:13px;font-weight:600;letter-spacing:.02em;transition:background .5s,color .5s,box-shadow .5s}
.ct-pill--open{background:rgba(76,143,93,.22);color:#8FD6A0;box-shadow:inset 0 0 0 1px rgba(76,143,93,.5)}
.ct-pill--closed{background:rgba(107,74,50,.3);color:var(--ct-brass-soft);box-shadow:inset 0 0 0 1px rgba(185,138,62,.4)}
.ct-pill--idle{background:rgba(250,246,239,.1);color:rgba(250,246,239,.7)}
.ct-dot{width:8px;height:8px;border-radius:50%}
.ct-dot--open{background:#6FCF87;animation:ct-pulse 2s ease-in-out infinite}
.ct-dot--closed{background:var(--ct-brass)}
.ct-dot--idle{background:rgba(250,246,239,.5)}
@keyframes ct-pulse{0%,100%{opacity:1}50%{opacity:.45}}
.ct-badge-detail{font-size:12px;color:rgba(250,246,239,.6)}

/* info cards */
.ct-grid{display:grid;gap:20px;grid-template-columns:1fr}
@media(min-width:640px){.ct-grid{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1024px){.ct-grid{grid-template-columns:repeat(4,1fr)}}
.ct-card{position:relative;display:flex;flex-direction:column;gap:10px;padding:24px 22px 22px;border-radius:16px;
  background:rgba(29,23,20,.6);border:1px solid rgba(185,138,62,.22);backdrop-filter:blur(8px);
  transition:transform .3s,border-color .3s,box-shadow .3s}
.ct-card:hover{transform:translateY(-6px);border-color:rgba(185,138,62,.5);
  box-shadow:0 24px 48px -16px rgba(0,0,0,.65)}
.ct-card-icon{width:44px;height:44px;border-radius:12px;background:rgba(185,138,62,.12);
  border:1px solid rgba(185,138,62,.35);color:var(--ct-brass-soft);
  display:flex;align-items:center;justify-content:center;margin-bottom:4px}
.ct-card-label{margin:0;font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--ct-brass)}
.ct-card-title{margin:0;font-family:var(--ct-serif);font-size:20px;font-weight:500;color:var(--ct-linen);line-height:1.2}
.ct-card-body{flex:1;min-height:56px}
.ct-card-addr{margin:0;font-style:normal;font-size:14px;line-height:1.55;color:rgba(250,246,239,.85)}
.ct-card-big{display:block;font-family:var(--ct-serif);font-size:22px;font-weight:500;color:var(--ct-brass-soft);
  text-decoration:none;transition:color .2s;line-height:1.3}
.ct-card-big--small{font-size:17px;word-break:break-word}
.ct-card-big:hover{color:var(--ct-linen)}
.ct-card-note{margin:6px 0 0;font-size:12px;color:rgba(250,246,239,.55)}
.ct-card-link{display:inline-flex;align-items:center;gap:6px;margin-top:14px;font-size:13px;font-weight:600;
  color:var(--ct-brass-soft);text-decoration:none;transition:gap .25s,color .25s}
.ct-card-link:hover{gap:10px;color:var(--ct-linen)}

/* hours */
.ct-hours-in{display:grid;gap:48px;align-items:start;grid-template-columns:1fr}
@media(min-width:1024px){.ct-hours-in{grid-template-columns:.9fr 1.1fr;gap:64px}
  .ct-hours-copy{position:sticky;top:140px}}
.ct-hours-badge{margin-top:20px}
.ct-hours-note{margin:16px 0 0;font-size:12px;color:rgba(250,246,239,.5)}
.ct-hours-timezone{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:12px;color:rgba(250,246,239,.55)}
.ct-hours-table{padding:10px;border-radius:16px;background:rgba(29,23,20,.6);
  border:1px solid rgba(185,138,62,.22);backdrop-filter:blur(8px)}
.ct-hours-table ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.ct-hours-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 16px;
  border-radius:10px;transition:background .2s}
.ct-hours-row:hover{background:rgba(185,138,62,.08)}
.ct-hours-row--today{background:linear-gradient(90deg,rgba(122,31,43,.5),rgba(185,138,62,.18));
  box-shadow:inset 0 0 0 1px rgba(185,138,62,.5)}
.ct-hours-row--today:hover{background:linear-gradient(90deg,rgba(122,31,43,.6),rgba(185,138,62,.24))}
.ct-hours-row--closed .ct-hours-val{color:rgba(250,246,239,.45)}
.ct-hours-day{display:flex;align-items:center;gap:10px;font-size:15px;color:rgba(250,246,239,.9)}
.ct-hours-row--today .ct-hours-day{color:var(--ct-linen);font-weight:600}
.ct-hours-dot{width:7px;height:7px;border-radius:50%;background:rgba(185,138,62,.55)}
.ct-hours-row--today .ct-hours-dot{background:#8FD6A0;box-shadow:0 0 0 4px rgba(143,214,160,.18)}
.ct-hours-today{margin-left:8px;padding:2px 10px;border-radius:999px;font-size:11px;font-weight:700;
  letter-spacing:.12em;text-transform:uppercase;color:var(--ct-linen);background:rgba(250,246,239,.15);
  border:1px solid rgba(250,246,239,.3)}
.ct-hours-val{font-family:var(--ct-serif);font-size:16px;color:var(--ct-brass-soft)}

/* map */
.ct-map-wrap{padding:8px;border-radius:20px;background:rgba(29,23,20,.55);
  border:1px solid rgba(185,138,62,.25);backdrop-filter:blur(8px);
  box-shadow:0 26px 52px -18px rgba(0,0,0,.7)}
.ct-map{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:14px;background:#0c0907}
.ct-map-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:18px}

/* form */
.ct-form-wrap{max-width:860px}
.ct-form-card{padding:24px;border-radius:18px;background:rgba(29,23,20,.6);backdrop-filter:blur(8px);
  border:1px solid rgba(185,138,62,.22);box-shadow:0 26px 52px -18px rgba(0,0,0,.7)}
@media(min-width:768px){.ct-form-card{padding:32px}}
.ct-grid-2{display:grid;gap:16px;grid-template-columns:1fr}
@media(min-width:640px){.ct-grid-2{grid-template-columns:repeat(2,1fr)}}
.ct-field{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}
.ct-label{font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--ct-brass)}
.ct-input{min-height:48px;padding:0 14px;border-radius:10px;font-size:15px;color:var(--ct-linen);
  background:rgba(29,23,20,.85);border:1px solid rgba(185,138,62,.4);transition:border-color .2s,box-shadow .2s}
.ct-input:hover{border-color:var(--ct-brass)}
.ct-input:focus-visible{outline:2px solid var(--ct-brass);outline-offset:2px}
.ct-input[aria-invalid="true"]{border-color:#e08a95;box-shadow:0 0 0 3px rgba(224,138,149,.18)}
.ct-textarea{padding:14px;resize:vertical;min-height:140px;line-height:1.6}
.ct-field-hint{margin:0;font-size:12px;color:rgba(250,246,239,.55)}
.ct-field-err{margin:0;font-size:12px;color:#ffb9c0}
.ct-counter{margin:0;font-size:12px;color:rgba(250,246,239,.6);text-align:right}
.ct-counter--max{color:#ffb9c0}
.ct-form-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
.ct-form-disclaimer{display:flex;align-items:flex-start;gap:10px;margin:20px 0 0;padding:12px 14px;border-radius:10px;
  font-size:13px;line-height:1.55;color:rgba(250,246,239,.75);
  background:rgba(185,138,62,.1);border:1px dashed rgba(185,138,62,.5)}
.ct-errors{margin:0 0 18px;padding:12px 14px;border-radius:10px;background:rgba(122,31,43,.25);
  border:1px solid rgba(224,138,149,.5)}
.ct-errors ul{margin:6px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:4px}
.ct-errors li{font-size:13px;color:#ffd7db}
.ct-errors-title{display:flex;align-items:center;gap:8px;margin:0;font-size:13px;font-weight:700;color:#ffd7db}
.ct-notice{display:flex;align-items:flex-start;gap:10px;margin:0 0 18px;padding:12px 14px;border-radius:10px;
  font-size:13px;line-height:1.55;color:rgba(250,246,239,.8);
  background:rgba(185,138,62,.1);border:1px dashed rgba(185,138,62,.5)}

/* success */
.ct-success{display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;padding:24px 10px}
.ct-success-icon{width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  color:var(--ct-linen);background:linear-gradient(160deg,#8A2433,#5E1620);border:2px solid var(--ct-brass)}
.ct-success-text{margin:0;max-width:56ch;font-size:15px;line-height:1.7;color:rgba(250,246,239,.8)}
.ct-success-text strong{color:var(--ct-linen)}
.ct-success-summary{margin:18px 0 0;width:100%;max-width:520px;display:flex;flex-direction:column;gap:10px;
  padding:18px;border-radius:14px;background:rgba(185,138,62,.06);border:1px solid rgba(185,138,62,.25);text-align:left}
.ct-success-summary div{display:grid;gap:4px;grid-template-columns:110px 1fr;padding-bottom:8px;
  border-bottom:1px solid rgba(185,138,62,.18)}
.ct-success-summary div:last-child{border-bottom:0;padding-bottom:0}
.ct-success-summary dt{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--ct-brass)}
.ct-success-summary dd{margin:0;font-size:14px;line-height:1.6;color:rgba(250,246,239,.85);white-space:pre-wrap;word-break:break-word}

/* final CTA — photo + overlay applied inline on the section */
.ct-final{position:relative;padding:96px 0;overflow:hidden}
@media(min-width:768px){.ct-final{padding:120px 0}}
.ct-final-in{max-width:760px;margin:0 auto;text-align:center}
.ct-final-sub{margin:16px auto 0;max-width:56ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.85)}

.ct-inner a:focus-visible,.ct-inner button:focus-visible,.ct-inner input:focus-visible,.ct-inner textarea:focus-visible{outline:2px solid var(--ct-brass);outline-offset:2px}
`;