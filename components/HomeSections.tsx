"use client";

/**
 * Randolph's Upholstery & Interiors — Home page sections (2–10).
 * Dark tufted theme matching the Hero. Glass cards, brass borders, SVG icons.
 * All images served from /public — no external URLs.
 * Mount after the Hero in app/page.tsx.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BUSINESS, useOpenStatus } from "@/lib/site";

declare module "react" {
  interface StyleHTMLAttributes<T> { href?: string; precedence?: string }
  interface LinkHTMLAttributes<T> { precedence?: string }
}

/* ------------------------------ shared data ------------------------------ */

const SERVICES = [
  { title: "Furniture Reupholstery", slug: "reupholstery", desc: "Fresh fabric, new padding, same beloved frame.", icon: "sofa" },
  { title: "Antique Restoration", slug: "antique-restoration", desc: "Heirloom pieces revived with period-accurate care.", icon: "antique" },
  { title: "Custom-made Furniture", slug: "custom-furniture", desc: "Built to your measurements, style and chosen fabric.", icon: "ruler" },
  { title: "Replacement Cushions", slug: "cushions", desc: "Foam, down or down-and-feather refills, cut to fit.", icon: "cushion" },
  { title: "Marine & Commercial", slug: "marine-commercial", desc: "Upholstery for boats, offices and mobile homes.", icon: "boat" },
  { title: "Window Treatments", slug: "window-treatments", desc: "Drapes, blinds, shutters, Roman and cellular shades.", icon: "curtain" },
];

// All image paths MUST start with "/" so they resolve to /public from any route.
const SERVICE_IMAGES: Record<string, string> = {
  sofa: "/images/Home/img1.webp",
  antique: "/images/Home/img2.webp",
  ruler: "/images/Home/img3.webp",
  cushion: "/images/Home/img4.webp",
  boat: "/images/Home/img5.webp",
  curtain: "/images/Home/img6.webp",
};

const PROCESS_STEPS = [
  { n: "01", title: "Strip & inspect", text: "Old fabric and padding are removed; the frame is checked for damage.", icon: "search" },
  { n: "02", title: "Tighten the frame", text: "Loose joints are glued and clamped so the piece is solid again.", icon: "clamp" },
  { n: "03", title: "Webbing & springs", text: "New webbing and springs are tied and tuned for comfortable support.", icon: "spring" },
  { n: "04", title: "Cushions & padding", text: "Fresh foam or down fills are cut to the original shape.", icon: "layer" },
  { n: "05", title: "Fabric & finish", text: "Your chosen fabric is fitted, stitched and finished by hand.", icon: "needle" },
];

const REVIEWS_PLACEHOLDER = "[Real customer review – confirm with client]";

const IMG_ARCH = "/images/Home/img-home.webp";
const IMG_BEFORE = "/images/gallery/img-before8.webp";
const IMG_AFTER = "/images/gallery/img-after8.webp";
const IMG_CTA = "/images/Home/img-cta.webp";

const FONT_URL = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap";

/* ------------------------------ SVG icons ------------------------------ */

function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
  switch (name) {
    case "sofa": return (<svg className={className} {...common}><path d="M4 18v-3a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3" /><path d="M2 18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v1Z" /><path d="M6 12V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" /></svg>);
    case "antique": return (<svg className={className} {...common}><path d="M12 2 4 6v6c0 5 3.5 9 8 10 4.5-1 8-5 8-10V6l-8-4Z" /><path d="M9 12h6" /><path d="M12 9v6" /></svg>);
    case "ruler": return (<svg className={className} {...common}><path d="M3 17 17 3l4 4L7 21l-4-4Z" /><path d="M7 17l2-2" /><path d="M10 14l2-2" /><path d="M13 11l2-2" /></svg>);
    case "cushion": return (<svg className={className} {...common}><rect x="3" y="8" width="18" height="10" rx="3" /><path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" /><path d="M7 13h10" /></svg>);
    case "boat": return (<svg className={className} {...common}><path d="M3 17c3 2 6 2 9 2s6 0 9-2" /><path d="M5 17 3 21h18l-2-4" /><path d="M12 4v10" /><path d="M12 4 7 9" /><path d="M12 4l5 5" /></svg>);
    case "curtain": return (<svg className={className} {...common}><path d="M4 4v16" /><path d="M20 4v16" /><path d="M4 4c3 3 5 3 8 0s5-3 8 0" /><path d="M4 10c3 3 5 3 8 0s5-3 8 0" /><path d="M4 16c3 3 5 3 8 0s5-3 8 0" /></svg>);
    case "search": return (<svg className={className} {...common}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>);
    case "clamp": return (<svg className={className} {...common}><path d="M6 4v16" /><path d="M6 8h10a2 2 0 0 1 0 4H6" /><path d="M6 16h8a2 2 0 0 0 0-4H6" /></svg>);
    case "spring": return (<svg className={className} {...common}><path d="M6 4c2 0 3 2 3 4s-1 4-3 4 3 2 3 4-1 4-3 4" /><path d="M18 4c-2 0-3 2-3 4s1 4 3 4-3 2-3 4 1 4 3 4" /></svg>);
    case "layer": return (<svg className={className} {...common}><path d="M12 3 3 8l9 5 9-5-9-5Z" /><path d="m3 13 9 5 9-5" /><path d="m3 18 9 5 9-5" /></svg>);
    case "needle": return (<svg className={className} {...common}><path d="M4 20 20 4" /><circle cx="5" cy="19" r="2" /><path d="M14 10l-4 4" /></svg>);
    case "pin": return (<svg className={className} {...common}><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>);
    case "phone": return (<svg className={className} {...common}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" /></svg>);
    case "headset": return (<svg className={className} {...common}><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><path d="M4 14a2 2 0 0 0 2 2h1v4a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3" /><path d="M20 14a2 2 0 0 1-2 2h-1v4a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3" /></svg>);
    case "clock": return (<svg className={className} {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
    case "quote": return (<svg className={className} {...common}><path d="M7 7h4v4H7c0 3 1 4 3 5" /><path d="M15 7h4v4h-4c0 3 1 4 3 5" /></svg>);
    case "star": return (<svg className={className} fill="currentColor" viewBox="0 0 24 24"><path d="m12 2 3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-7Z" /></svg>);
    case "arrow": return (<svg className={className} {...common}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
    case "check": return (<svg className={className} {...common}><path d="m5 12 5 5L20 7" /></svg>);
    case "spark": return (<svg className={className} {...common}><path d="M12 3v4" /><path d="M12 17v4" /><path d="M3 12h4" /><path d="M17 12h4" /><path d="m5.6 5.6 2.8 2.8" /><path d="m15.6 15.6 2.8 2.8" /><path d="m5.6 18.4 2.8-2.8" /><path d="m15.6 8.4 2.8-2.8" /></svg>);
    default: return null;
  }
}

/* ------------------------------ scroll reveal ------------------------------ */

function useReveal<T extends HTMLElement>(): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }),
      { threshold: 0.1, rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
}

/* ------------------------------ Open badge ------------------------------ */

function OpenBadge() {
  const status = useOpenStatus();
  const state = status === null ? "idle" : status.isOpen ? "open" : "closed";
  const pill =
    state === "open" ? "bg-[#4C8F5D]/20 text-[#8FD6A0] ring-[#4C8F5D]/50"
      : state === "closed" ? "bg-[#6B4A32]/30 text-[#D8B36A] ring-[#B98A3E]/40"
      : "bg-[#FAF6EF]/10 text-[#FAF6EF]/70 ring-transparent";
  const dot = state === "open" ? "bg-[#6FCF87] hs-dot-pulse" : state === "closed" ? "bg-[#B98A3E]" : "bg-[#FAF6EF]/50";
  return (
    <span className="inline-flex items-center gap-2" title={status?.ariaLabel ?? "Checking shop hours"}>
      <span aria-label={status?.ariaLabel ?? "Checking shop hours"}
        className={`inline-flex min-h-[28px] items-center gap-2 rounded-full px-3 py-1 text-[12px] font-semibold ring-1 transition-colors duration-500 ${pill}`}>
        <span aria-hidden className={`h-2 w-2 rounded-full ${dot}`} />
        {status === null ? "Checking hours…" : status.pill}
      </span>
      {status && <span className="hidden text-[12px] text-[#FAF6EF]/60 sm:inline">– {status.detail}</span>}
    </span>
  );
}

/* ------------------------------ 1. Trust Strip ------------------------------ */

function TrustStrip() {
  const [ref, v] = useReveal<HTMLElement>();
  const items = ["Master Upholsterer", "In the trade since 1973", "Whitman, MA"];
  return (
    <section ref={ref} className="hs-trust">
      <div className="hs-inner hs-trust-in">
        {items.map((t, i) => (
          <span key={t} className={`hs-trust-item ${v ? "hs-reveal" : ""}`} style={{ animationDelay: `${i * 0.12}s` }}>
            <span aria-hidden className="hs-stitch-line" />
            {t}
            <span aria-hidden className="hs-stitch-line" />
          </span>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------ 2. Before & After ------------------------------ */

function BeforeAfterSection() {
  const [ref, v] = useReveal<HTMLElement>();
  const [pos, setPos] = useState(50);
  return (
    <section ref={ref} className="hs-section hs-ba-section">
      <div className="hs-inner">
        <div className={`hs-head ${v ? "hs-reveal" : ""}`}>
          <p className="hs-eyebrow">Real Transformations</p>
          <h2 className="hs-h2">Before &amp; After</h2>
          <p className="hs-sub">Drag the handle to reveal the restoration. Sample photos — real client work will replace these.</p>
        </div>
        <div className={`hs-ba-wrap ${v ? "hs-reveal" : ""}`} style={{ animationDelay: "0.15s" }}>
          <div className="hs-ba-frame">
            <img className="hs-ba-img" src={IMG_BEFORE} loading="lazy" decoding="async"
              alt="Sample before photo: a plain stripped wooden chair awaiting upholstery" />
            <div className="hs-ba-after" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <img className="hs-ba-img" src={IMG_AFTER} loading="lazy" decoding="async"
                alt="Sample after photo: a fully upholstered accent chair in warm fabric" />
            </div>
            <div aria-hidden className="hs-ba-line" style={{ left: `${pos}%` }}>
              <span className="hs-ba-knob"><i /><i /></span>
            </div>
            <span className="hs-ba-label hs-ba-label--b">Before</span>
            <span className="hs-ba-label hs-ba-label--a">After</span>
            <input className="hs-ba-range" type="range" min={0} max={100} step={0.5} value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label="Reveal before and after upholstery sample" />
          </div>
          <p className="hs-ba-cap">Sample photo – real before/after photos from client</p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ 3. Services Overview ------------------------------ */

function ServicesOverview() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="hs-section hs-services">
      <div className="hs-glow hs-glow--brass" aria-hidden />
      <div className="hs-inner">
        <div className={`hs-head ${v ? "hs-reveal" : ""}`}>
          <p className="hs-eyebrow">What we do</p>
          <h2 className="hs-h2">Our Services</h2>
          <p className="hs-sub">From a single dining chair to a full room of draperies — every piece is handled in our Whitman workshop.</p>
        </div>
        <div className="hs-grid-services">
          {SERVICES.map((s, i) => (
            <Link key={s.slug} href={`/services#${s.slug}`}
              className={`hs-card-img ${v ? "hs-reveal" : ""}`}
              style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="hs-card-media">
                <img
                  src={SERVICE_IMAGES[s.icon]}
                  alt={`Sample photo: ${s.title.toLowerCase()} work in progress`}
                  loading="lazy"
                  decoding="async"
                />
                <div className="hs-card-media-shade" />
                <span className="hs-card-icon-float">
                  <Icon name={s.icon} className="w-5 h-5" />
                </span>
                <span className="hs-card-num-float">{String(i + 1).padStart(2, "0")}</span>
                <span className="hs-card-sample">Sample photo</span>
              </div>
              <div className="hs-card-body">
                <h3 className="hs-card-title">{s.title}</h3>
                <p className="hs-card-desc">{s.desc}</p>
                <span className="hs-card-link">
                  Learn more
                  <Icon name="arrow" className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <div className={`hs-cta-row ${v ? "hs-reveal" : ""}`} style={{ animationDelay: "0.5s" }}>
          <Link href="/services" className="hs-btn-g">
            View all services
            <Icon name="arrow" className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ 4. Reupholster or Buy New ------------------------------ */

function ReupholsterOrBuy() {
  const [ref, v] = useReveal<HTMLElement>();
  const reasons = [
    { t: "Keep what you love", d: "The frame, proportions and memories stay — only the surface is renewed." },
    { t: "Better materials", d: "Choose from premium fabrics that outlast most new, mass-produced furniture." },
    { t: "Less waste", d: "Restoring extends the life of solid wood frames instead of sending them to landfill." },
    { t: "Made to last", d: "Hand-tied springs and quality padding bring back the original comfort." },
  ];
  return (
    <section ref={ref} className="hs-section hs-compare">
      <div className="hs-inner hs-compare-in">
        <div className={`hs-compare-copy ${v ? "hs-reveal" : ""}`}>
          <p className="hs-eyebrow">Worth restoring?</p>
          <h2 className="hs-h2">Reupholster or Buy New?</h2>
          <p className="hs-sub">If the frame is solid and the shape is right, restoration often makes more sense than replacement — especially for pieces with character you cannot find in a store today.</p>
          <div className="hs-reasons">
            {reasons.map((r, i) => (
              <div key={r.t} className={`hs-reason ${v ? "hs-reveal" : ""}`} style={{ animationDelay: `${0.15 + i * 0.1}s` }}>
                <span className="hs-reason-mark"><Icon name="check" className="w-4 h-4" /></span>
                <div>
                  <h4 className="hs-reason-title">{r.t}</h4>
                  <p className="hs-reason-desc">{r.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className={`hs-compare-visual ${v ? "hs-reveal" : ""}`} style={{ animationDelay: "0.2s" }}>
          <div className="hs-compare-card">
            <img src={IMG_ARCH} alt="Sample photo: a restored armchair in a warm workshop-toned room" loading="lazy" decoding="async" />
            <div className="hs-compare-shade" />
            <p className="hs-compare-cap">Sample photo – real project photos from client</p>
          </div>
          <div className="hs-compare-badge">
            <Icon name="spark" className="w-5 h-5" />
            <span>50+ Years<br />of Craft</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ 5. Business Hours ------------------------------ */

function BusinessHours() {
  const [ref, v] = useReveal<HTMLElement>();
  const rows = [
    { day: "Monday", hours: "Closed", closed: true },
    { day: "Tuesday", hours: "10:00 am – 5:00 pm" },
    { day: "Wednesday", hours: "10:00 am – 5:00 pm" },
    { day: "Thursday", hours: "10:00 am – 5:00 pm" },
    { day: "Friday", hours: "10:00 am – 5:00 pm" },
    { day: "Saturday", hours: "10:00 am – 3:00 pm" },
    { day: "Sunday", hours: "Closed", closed: true },
  ];
  return (
    <section ref={ref} className="hs-section hs-hours">
      <div className="hs-inner hs-hours-in">
        <div className={`hs-hours-copy ${v ? "hs-reveal" : ""}`}>
          <p className="hs-eyebrow">Visit the workshop</p>
          <h2 className="hs-h2">Shop Hours</h2>
          <div className="hs-hours-badge"><OpenBadge /></div>
          <p className="hs-sub">Drop by during opening hours or call ahead — we are happy to talk through your piece in person.</p>
          <p className="hs-hours-note">Hours [Confirm with client]</p>
        </div>
        <div className={`hs-hours-table ${v ? "hs-reveal" : ""}`} style={{ animationDelay: "0.15s" }}>
          {rows.map((r) => (
            <div key={r.day} className={`hs-hours-row ${r.closed ? "hs-hours-closed" : ""}`}>
              <span className="hs-hours-day"><Icon name="clock" className="w-4 h-4" /> {r.day}</span>
              <span className="hs-hours-val">{r.hours}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ 6. Customer Reviews ------------------------------ */

function CustomerReviews() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="hs-section hs-reviews">
      <div className="hs-inner">
        <div className={`hs-head ${v ? "hs-reveal" : ""}`}>
          <p className="hs-eyebrow">Kind words</p>
          <h2 className="hs-h2">What Customers Say</h2>
          <p className="hs-sub">Real reviews will be added once confirmed with the client.</p>
        </div>
        <div className="hs-grid hs-grid-3">
          {[1, 2, 3].map((n, i) => (
            <figure key={n} className={`hs-review ${v ? "hs-reveal" : ""}`} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="hs-review-quote"><Icon name="quote" className="w-8 h-8" /></div>
              <div className="hs-stars" aria-label="5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((s) => <Icon key={s} name="star" className="w-4 h-4" />)}
              </div>
              <blockquote className="hs-review-text">
                <p>{REVIEWS_PLACEHOLDER}</p>
              </blockquote>
              <figcaption className="hs-review-name">— [Customer name – confirm with client]</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ 7. Fabric Introduction ------------------------------ */

function FabricIntro() {
  const [ref, v] = useReveal<HTMLElement>();
  const fabrics = ["Robert Allen", "Kravet", "Duralee", "Greenhouse", "Charlotte Fabrics", "Stroheim"];
  return (
    <section ref={ref} className="hs-section hs-fabrics">
      <div className="hs-glow hs-glow--wine" aria-hidden />
      <div className="hs-inner hs-fabrics-in">
        <div className={`hs-fabrics-copy ${v ? "hs-reveal" : ""}`}>
          <p className="hs-eyebrow">The finishing touch</p>
          <h2 className="hs-h2">Fabrics for Every Style</h2>
          <p className="hs-sub">From velvet and linen to performance fabrics for outdoor use — we carry a curated library and can source almost anything. Bring a swatch, a photo or just an idea.</p>
          <div className={`hs-brands ${v ? "hs-reveal" : ""}`} style={{ animationDelay: "0.2s" }}>
            {fabrics.map((b) => <span key={b} className="hs-brand">{b}</span>)}
          </div>
          <div className={`hs-cta-row ${v ? "hs-reveal" : ""}`} style={{ animationDelay: "0.3s" }}>
            <Link href="/fabrics" className="hs-btn-p">Explore fabrics <Icon name="arrow" className="w-4 h-4" /></Link>
          </div>
        </div>
        <div className={`hs-fabrics-visual ${v ? "hs-reveal" : ""}`} style={{ animationDelay: "0.15s" }}>
          <div className="hs-swatch-stack">
            <span className="hs-sw hs-sw-1" />
            <span className="hs-sw hs-sw-2" />
            <span className="hs-sw hs-sw-3" />
            <span className="hs-sw hs-sw-4" />
            <span className="hs-sw hs-sw-5" />
            <span className="hs-sw hs-sw-6" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ 8. How It Works Preview ------------------------------ */

function HowItWorksPreview() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="hs-section hs-process">
      <div className="hs-inner">
        <div className={`hs-head ${v ? "hs-reveal" : ""}`}>
          <p className="hs-eyebrow">The craft</p>
          <h2 className="hs-h2">How It Works</h2>
          <p className="hs-sub">A careful, step-by-step restoration — every piece is taken apart and rebuilt by hand in our Whitman workshop.</p>
        </div>
        <ol className="hs-steps">
          {PROCESS_STEPS.map((s, i) => (
            <li key={s.n} className={`hs-step ${v ? "hs-reveal" : ""}`} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="hs-step-head">
                <span className="hs-step-icon"><Icon name={s.icon} className="w-5 h-5" /></span>
                <span className="hs-step-num">{s.n}</span>
              </div>
              <div>
                <h3 className="hs-step-title">{s.title}</h3>
                <p className="hs-step-desc">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className={`hs-cta-row ${v ? "hs-reveal" : ""}`} style={{ animationDelay: "0.55s" }}>
          <Link href="/how-it-works" className="hs-btn-g">Full process <Icon name="arrow" className="w-4 h-4" /></Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ 9. Business Information ------------------------------ */

function BusinessInfo() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="hs-section hs-info">
      <div className="hs-inner">
        <div className={`hs-info-card ${v ? "hs-reveal" : ""}`}>
          <p className="hs-eyebrow">Get in touch</p>
          <h2 className="hs-h2">Visit or Call the Workshop</h2>
          <div className="hs-info-grid">
            <div className="hs-info-item">
              <span className="hs-info-icon"><Icon name="pin" className="w-6 h-6" /></span>
              <div>
                <p className="hs-info-label">Address</p>
                <p className="hs-info-val">{BUSINESS.address}</p>
              </div>
            </div>
            <div className="hs-info-item">
              <span className="hs-info-icon"><Icon name="phone" className="w-6 h-6" /></span>
              <div>
                <p className="hs-info-label">Local</p>
                <a href={BUSINESS.phoneHref} className="hs-info-val hs-link">{BUSINESS.phone}</a>
              </div>
            </div>
            <div className="hs-info-item">
              <span className="hs-info-icon"><Icon name="headset" className="w-6 h-6" /></span>
              <div>
                <p className="hs-info-label">Toll-free</p>
                <a href={BUSINESS.tollFreeHref} className="hs-info-val hs-link">{BUSINESS.tollFree}</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ 10. Final CTA ------------------------------ */

function FinalCTA() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="hs-section hs-final">
      <img className="hs-final-bg" src={IMG_CTA} alt="" aria-hidden loading="lazy" decoding="async" />
      <div className="hs-final-overlay" aria-hidden />
      <div className="hs-final-grain" aria-hidden />
      <div className="hs-inner hs-final-in">
        <div className={`hs-final-copy ${v ? "hs-reveal" : ""}`}>
          <p className="hs-eyebrow hs-eyebrow--light">Ready when you are</p>
          <h2 className="hs-h2 hs-h2--light">Bring Your Piece Back to Life</h2>
          <p className="hs-sub hs-sub--light">Send a few photos and tell us what you have in mind. The shop will reply with a free, no-obligation estimate.</p>
          <div className="hs-cta-row hs-cta-row--light">
            <Link href="/free-estimate" className="hs-btn-light">Get a Free Estimate <Icon name="arrow" className="w-4 h-4" /></Link>
            <a href={BUSINESS.phoneHref} className="hs-btn-ghost-light"><Icon name="phone" className="w-4 h-4" /> {BUSINESS.phone}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ composed export ------------------------------ */

export function HomeSections() {
  return (
    <>
      <style href="hs-home-css" precedence="medium">{CSS}</style>
      <link rel="stylesheet" precedence="default" href={FONT_URL} />
      <TrustStrip />
      <BeforeAfterSection />
      <ServicesOverview />
      <ReupholsterOrBuy />
      <BusinessHours />
      <CustomerReviews />
      <FabricIntro />
      <HowItWorksPreview />
      <BusinessInfo />
      <FinalCTA />
    </>
  );
}

/* ------------------------------ styles ------------------------------ */

const CSS = `
:root{
  --hs-burgundy:#7A1F2B; --hs-burgundy-deep:#5E1620; --hs-walnut:#6B4A32;
  --hs-brass:#B98A3E; --hs-brass-soft:#D8B36A; --hs-linen:#FAF6EF; --hs-deep:#1D1714;
  --hs-bg:#241C18;
  --hs-serif:"Playfair Display",Georgia,"Times New Roman",serif;
  --hs-sans:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
}
.hs-inner{max-width:1200px;margin:0 auto;padding:0 20px;position:relative;z-index:2}
@media(min-width:640px){.hs-inner{padding:0 28px}}
@media(min-width:1024px){.hs-inner{padding:0 40px}}

.hs-section{padding:80px 0;position:relative;overflow:hidden;
  background-color:var(--hs-bg);
  background-image:
    radial-gradient(ellipse 90% 70% at 70% 18%, rgba(185,138,62,.06), transparent 60%),
    radial-gradient(ellipse 70% 60% at 12% 88%, rgba(122,31,43,.12), transparent 65%),
    repeating-linear-gradient(45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    repeating-linear-gradient(-45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    radial-gradient(circle at 48px 48px, rgba(0,0,0,.5) 0 3px, rgba(255,255,255,.04) 4px, transparent 6px);
  background-size:auto,auto,auto,auto,96px 96px;
}
@media(min-width:768px){.hs-section{padding:100px 0}}
@media(min-width:1280px){.hs-section{padding:120px 0}}

.hs-glow{position:absolute;border-radius:50%;filter:blur(120px);pointer-events:none;z-index:0}
.hs-glow--brass{top:-140px;right:-10%;width:440px;height:440px;background:rgba(185,138,62,.08)}
.hs-glow--wine{bottom:-22%;left:-8%;width:400px;height:400px;background:rgba(122,31,43,.15)}

.hs-head{text-align:center;max-width:680px;margin:0 auto 48px;position:relative;z-index:2}
@media(min-width:768px){.hs-head{margin:0 auto 64px}}
.hs-eyebrow{font-size:12px;font-weight:600;letter-spacing:.28em;text-transform:uppercase;color:var(--hs-brass);margin:0 0 12px}
.hs-eyebrow--light{color:rgba(250,246,239,.7)}
.hs-h2{font-family:var(--hs-serif);font-weight:500;font-size:clamp(1.9rem,4vw,2.8rem);line-height:1.1;color:var(--hs-linen);margin:0 0 16px}
.hs-h2--light{color:var(--hs-linen)}
.hs-sub{font-size:16px;line-height:1.65;color:rgba(250,246,239,.7);margin:0}
.hs-sub--light{color:rgba(250,246,239,.75)}

.hs-cta-row{margin-top:32px;display:flex;flex-wrap:wrap;gap:14px;justify-content:center;position:relative;z-index:2}
.hs-cta-row--light{justify-content:center}
.hs-btn-p,.hs-btn-g,.hs-btn-light,.hs-btn-ghost-light{display:inline-flex;align-items:center;gap:8px;justify-content:center;min-height:48px;padding:0 24px;border-radius:10px;font-size:15px;font-weight:600;text-decoration:none;transition:transform .25s,box-shadow .25s,filter .25s,background .25s,border-color .25s}
.hs-btn-p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--hs-linen);box-shadow:0 10px 26px -12px rgba(122,31,43,.9)}
.hs-btn-p:hover{transform:translateY(-2px);filter:brightness(1.12);box-shadow:0 16px 34px -12px rgba(122,31,43,1)}
.hs-btn-g{border:1px solid rgba(185,138,62,.5);color:var(--hs-linen)}
.hs-btn-g:hover{background:rgba(185,138,62,.12);border-color:var(--hs-brass);transform:translateY(-2px)}
.hs-btn-light{background:var(--hs-linen);color:var(--hs-burgundy);box-shadow:0 10px 26px -12px rgba(0,0,0,.5)}
.hs-btn-light:hover{transform:translateY(-2px);filter:brightness(1.05)}
.hs-btn-ghost-light{border:1px solid rgba(250,246,239,.4);color:var(--hs-linen)}
.hs-btn-ghost-light:hover{background:rgba(250,246,239,.1);border-color:var(--hs-linen);transform:translateY(-2px)}
.hs-btn-p:active,.hs-btn-g:active,.hs-btn-light:active,.hs-btn-ghost-light:active{transform:translateY(0)}

.hs-reveal{opacity:0;transform:translateY(28px);animation:hs-fade-up .8s cubic-bezier(.22,.61,.36,1) forwards}
@keyframes hs-fade-up{to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.hs-reveal{animation:none;opacity:1;transform:none}}

.hs-trust{background:var(--hs-deep);border-top:1px solid rgba(185,138,62,.25);border-bottom:1px solid rgba(185,138,62,.25);position:relative;z-index:2}
.hs-trust-in{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px 28px;padding:22px 20px}
.hs-trust-item{font-size:13px;letter-spacing:.14em;color:rgba(250,246,239,.85);display:flex;align-items:center;gap:12px}
.hs-stitch-line{height:1px;width:24px;flex:none;
  background-image:repeating-linear-gradient(90deg,var(--hs-brass) 0 4px,transparent 4px 8px)}

.hs-ba-wrap{max-width:640px;margin:0 auto;position:relative;z-index:2}
.hs-ba-frame{position:relative;aspect-ratio:4/3;overflow:hidden;border-radius:16px;
  background:#2A2422;box-shadow:0 30px 60px -20px rgba(0,0,0,.6),inset 0 0 0 1px rgba(185,138,62,.3)}
.hs-ba-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hs-ba-after{position:absolute;inset:0}
.hs-ba-line{position:absolute;top:0;bottom:0;width:2px;background:var(--hs-linen);z-index:3;pointer-events:none;box-shadow:0 0 8px rgba(0,0,0,.5)}
.hs-ba-knob{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;background:var(--hs-brass);display:flex;align-items:center;justify-content:center;gap:3px;box-shadow:0 6px 14px rgba(0,0,0,.5),0 0 0 2px var(--hs-linen);transition:transform .15s}
.hs-ba-frame:hover .hs-ba-knob{transform:translate(-50%,-50%) scale(1.08)}
.hs-ba-knob i{display:block;width:1px;height:14px;background:var(--hs-deep)}
.hs-ba-label{position:absolute;bottom:12px;z-index:3;background:rgba(29,23,20,.85);padding:4px 12px;border-radius:6px;font-size:12px;font-weight:600;color:var(--hs-linen);pointer-events:none}
.hs-ba-label--b{left:12px}.hs-ba-label--a{right:12px}
.hs-ba-range{position:absolute;inset:0;z-index:4;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;-webkit-appearance:none;appearance:none;background:transparent}
.hs-ba-range::-webkit-slider-thumb{-webkit-appearance:none;width:44px;height:300px}
.hs-ba-range::-moz-range-thumb{width:44px;height:300px;border:0;background:transparent}
.hs-ba-cap{text-align:center;margin:16px 0 0;font-size:12px;color:rgba(250,246,239,.5);position:relative;z-index:2}

.hs-grid-services{display:grid;gap:20px;grid-template-columns:1fr;position:relative;z-index:2}
@media(min-width:640px){.hs-grid-services{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1024px){.hs-grid-services{grid-template-columns:repeat(3,1fr);gap:22px}}

.hs-card-img{display:flex;flex-direction:column;min-width:0;padding:0;overflow:hidden;border-radius:14px;
  text-decoration:none;background:rgba(29,23,20,.72);backdrop-filter:blur(8px);
  border:1px solid rgba(185,138,62,.22);transition:transform .3s,box-shadow .3s,border-color .3s}
.hs-card-img:hover{transform:translateY(-6px);border-color:rgba(185,138,62,.55);box-shadow:0 24px 48px -16px rgba(0,0,0,.65)}
.hs-card-img:focus-visible{outline:2px solid var(--hs-brass);outline-offset:2px}

.hs-card-media{position:relative;aspect-ratio:16/10;overflow:hidden;flex:none;background:#2A2422}
.hs-card-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  transition:transform .8s cubic-bezier(.22,.61,.36,1)}
.hs-card-img:hover .hs-card-media img{transform:scale(1.07)}
.hs-card-media-shade{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(to top,rgba(29,23,20,.9) 0%,rgba(29,23,20,.15) 45%,transparent 75%)}
.hs-card-icon-float{position:absolute;top:12px;left:12px;width:36px;height:36px;border-radius:9px;
  background:rgba(29,23,20,.8);backdrop-filter:blur(6px);border:1px solid rgba(185,138,62,.45);
  display:flex;align-items:center;justify-content:center;color:#D8B36A;
  transition:transform .3s,background .3s,color .3s}
.hs-card-img:hover .hs-card-icon-float{transform:translateY(-2px);background:rgba(185,138,62,.28);color:#FAF6EF}
.hs-card-num-float{position:absolute;top:12px;right:12px;font-family:var(--hs-serif);font-size:11px;
  letter-spacing:.12em;color:rgba(250,246,239,.85);background:rgba(29,23,20,.8);
  backdrop-filter:blur(6px);padding:4px 9px;border-radius:6px;border:1px solid rgba(185,138,62,.25)}
.hs-card-sample{position:absolute;left:12px;bottom:10px;font-size:11px;letter-spacing:.04em;
  color:rgba(250,246,239,.75);background:rgba(29,23,20,.75);padding:3px 8px;border-radius:5px}

.hs-card-body{padding:18px 20px 20px;display:flex;flex-direction:column;gap:8px;flex:1}
.hs-card-img .hs-card-title{font-family:var(--hs-serif);font-size:17px;font-weight:500;color:#FAF6EF;margin:0}
.hs-card-img .hs-card-desc{font-size:13px;line-height:1.55;color:rgba(250,246,239,.65);margin:0;flex:1}
.hs-card-img .hs-card-link{margin-top:10px;font-size:13px;font-weight:600;color:#D8B36A;
  display:inline-flex;align-items:center;gap:6px;transition:gap .25s,color .25s}
.hs-card-img:hover .hs-card-link{gap:10px;color:#FAF6EF}

.hs-services .hs-btn-g{border:1px solid rgba(185,138,62,.5);color:#FAF6EF;background:transparent}
.hs-services .hs-btn-g:hover{background:rgba(185,138,62,.12);border-color:#B98A3E;transform:translateY(-2px)}

.hs-compare-in{display:grid;gap:48px;align-items:center;grid-template-columns:1fr;position:relative;z-index:2}
@media(min-width:1024px){.hs-compare-in{grid-template-columns:1.1fr .9fr;gap:64px}}
.hs-reasons{display:grid;gap:16px;margin-top:28px}
@media(min-width:640px){.hs-reasons{grid-template-columns:repeat(2,1fr)}}
.hs-reason{display:flex;gap:12px;align-items:flex-start}
.hs-reason-mark{flex:none;width:28px;height:28px;border-radius:50%;background:var(--hs-burgundy);color:var(--hs-linen);display:flex;align-items:center;justify-content:center}
.hs-reason-title{font-family:var(--hs-serif);font-size:16px;font-weight:500;color:var(--hs-linen);margin:0 0 4px}
.hs-reason-desc{font-size:14px;line-height:1.55;color:rgba(250,246,239,.65);margin:0}
.hs-compare-visual{position:relative}
.hs-compare-card{position:relative;aspect-ratio:4/5;border-radius:20px;overflow:hidden;background:#2A2422;
  box-shadow:0 30px 60px -20px rgba(0,0,0,.7),inset 0 0 0 1px rgba(185,138,62,.3)}
.hs-compare-card img{width:100%;height:100%;object-fit:cover;transition:transform 1.2s cubic-bezier(.22,.61,.36,1)}
.hs-compare-card:hover img{transform:scale(1.04)}
.hs-compare-shade{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(to top,rgba(29,23,20,.7),transparent 45%,rgba(29,23,20,.2))}
.hs-compare-cap{position:absolute;right:12px;bottom:12px;margin:0;background:rgba(29,23,20,.85);padding:4px 10px;border-radius:6px;font-size:11px;color:var(--hs-linen)}
.hs-compare-badge{position:absolute;top:-18px;right:-8px;z-index:5;display:flex;align-items:center;gap:10px;
  padding:12px 16px;border-radius:12px;color:var(--hs-linen);
  background:rgba(29,23,20,.85);border:1px solid rgba(185,138,62,.4);backdrop-filter:blur(8px);
  box-shadow:0 18px 34px -14px rgba(0,0,0,.7)}
@media(min-width:1024px){.hs-compare-badge{right:-24px}}
.hs-compare-badge span{font-size:13px;font-weight:600;line-height:1.2}

.hs-hours-in{display:grid;gap:40px;align-items:start;grid-template-columns:1fr;position:relative;z-index:2}
@media(min-width:1024px){.hs-hours-in{grid-template-columns:1fr 1fr;gap:64px}}
.hs-hours-badge{margin-top:20px}
.hs-hours-note{margin-top:16px;font-size:12px;color:rgba(250,246,239,.5)}
.hs-hours-table{display:flex;flex-direction:column;gap:2px;
  background:rgba(29,23,20,.5);backdrop-filter:blur(8px);
  border:1px solid rgba(185,138,62,.25);border-radius:14px;padding:8px}
.hs-hours-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-radius:8px;transition:background .2s}
.hs-hours-row:hover{background:rgba(185,138,62,.08)}
.hs-hours-closed{opacity:.55}
.hs-hours-day{font-size:14px;color:rgba(250,246,239,.85);display:flex;align-items:center;gap:8px}
.hs-hours-val{font-size:14px;font-weight:500;color:var(--hs-brass-soft)}

.hs-review{display:flex;flex-direction:column;gap:14px;padding:28px 24px;border-radius:14px;margin:0;
  background:rgba(29,23,20,.5);backdrop-filter:blur(8px);
  border:1px solid rgba(185,138,62,.2);position:relative;transition:transform .3s,border-color .3s}
.hs-review:hover{transform:translateY(-4px);border-color:var(--hs-brass)}
.hs-review-quote{position:absolute;top:16px;right:20px;color:rgba(185,138,62,.25)}
.hs-stars{color:var(--hs-brass);display:flex;gap:2px}
.hs-review-text{font-family:var(--hs-serif);font-size:16px;line-height:1.6;color:var(--hs-linen);margin:0;flex:1;font-style:italic}
.hs-review-text p{margin:0}
.hs-review-name{font-size:13px;color:rgba(250,246,239,.5);margin:0}

.hs-fabrics-in{display:grid;gap:48px;align-items:center;grid-template-columns:1fr;position:relative;z-index:2}
@media(min-width:1024px){.hs-fabrics-in{grid-template-columns:1fr 1fr;gap:64px}}
.hs-brands{display:flex;flex-wrap:wrap;gap:8px;margin-top:24px}
.hs-brand{padding:6px 14px;border-radius:999px;background:rgba(185,138,62,.08);border:1px solid rgba(185,138,62,.25);font-size:13px;color:var(--hs-linen);transition:background .2s,border-color .2s,color .2s}
.hs-brand:hover{background:rgba(185,138,62,.18);border-color:var(--hs-brass);color:var(--hs-brass-soft)}
.hs-swatch-stack{position:relative;aspect-ratio:1/1;max-width:340px;margin:0 auto}
.hs-sw{position:absolute;border-radius:14px;box-shadow:0 16px 32px -12px rgba(0,0,0,.6);transition:transform .4s cubic-bezier(.22,.61,.36,1);border:1px solid rgba(250,246,239,.1)}
.hs-swatch-stack:hover .hs-sw{transform:translateY(-6px) rotate(0deg) !important}
.hs-sw-1{inset:0 30% 30% 0;background:linear-gradient(135deg,#8A2433,#5E1620);transform:rotate(-6deg)}
.hs-sw-2{inset:0 0 40% 30%;background:repeating-linear-gradient(45deg,#6B4A32 0 5px,#57392A 5px 10px);transform:rotate(-3deg)}
.hs-sw-3{inset:30% 0 0 30%;background:repeating-linear-gradient(0deg,#B98A3E 0 3px,#9C722C 3px 6px);transform:rotate(2deg)}
.hs-sw-4{inset:30% 30% 0 0;background:repeating-linear-gradient(90deg,#FAF6EF 0 2px,#ECE2CF 2px 4px);transform:rotate(5deg)}
.hs-sw-5{inset:40% 10% 10% 40%;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.2),transparent 45%),linear-gradient(135deg,#4A6B7A,#2C4048);transform:rotate(-4deg)}
.hs-sw-6{inset:10% 40% 40% 10%;background:repeating-linear-gradient(0deg,#8B6F47 0 4px,#6B5234 4px 8px);transform:rotate(4deg)}

.hs-steps{list-style:none;margin:0;padding:0;display:grid;gap:16px;grid-template-columns:1fr;position:relative;z-index:2}
@media(min-width:768px){.hs-steps{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1024px){.hs-steps{grid-template-columns:repeat(5,1fr);gap:12px}}
.hs-step{position:relative;display:flex;flex-direction:column;gap:10px;padding:24px 20px;border-radius:14px;
  background:rgba(29,23,20,.5);backdrop-filter:blur(8px);
  border:1px solid rgba(185,138,62,.2);transition:transform .3s,box-shadow .3s,border-color .3s}
.hs-step:hover{transform:translateY(-6px);box-shadow:0 24px 48px -16px rgba(0,0,0,.6);border-color:var(--hs-brass)}
.hs-step-head{display:flex;align-items:center;justify-content:space-between}
.hs-step-icon{width:36px;height:36px;border-radius:10px;background:rgba(185,138,62,.12);border:1px solid rgba(185,138,62,.3);display:flex;align-items:center;justify-content:center;color:var(--hs-brass-soft)}
.hs-step-num{font-family:var(--hs-serif);font-size:14px;color:rgba(250,246,239,.4);letter-spacing:.1em}
.hs-step-title{font-family:var(--hs-serif);font-size:17px;font-weight:500;color:var(--hs-linen);margin:0}
.hs-step-desc{font-size:14px;line-height:1.55;color:rgba(250,246,239,.65);margin:0}

.hs-info-card{max-width:820px;margin:0 auto;padding:40px 28px;border-radius:20px;text-align:center;position:relative;z-index:2;
  background:rgba(29,23,20,.5);backdrop-filter:blur(8px);
  border:1px solid rgba(185,138,62,.25);box-shadow:0 24px 48px -20px rgba(0,0,0,.6)}
@media(min-width:768px){.hs-info-card{padding:48px 40px}}
.hs-info-grid{display:grid;gap:24px;margin-top:32px;grid-template-columns:1fr}
@media(min-width:768px){.hs-info-grid{grid-template-columns:repeat(3,1fr);gap:32px}}
.hs-info-item{display:flex;gap:14px;align-items:center;text-align:left;
  padding:16px;border-radius:12px;background:rgba(185,138,62,.05);border:1px solid rgba(185,138,62,.15);transition:border-color .2s,background .2s}
.hs-info-item:hover{border-color:var(--hs-brass);background:rgba(185,138,62,.1)}
@media(min-width:768px){.hs-info-item{flex-direction:column;text-align:center;gap:10px}}
.hs-info-icon{flex:none;width:44px;height:44px;border-radius:12px;background:rgba(185,138,62,.15);border:1px solid rgba(185,138,62,.3);display:flex;align-items:center;justify-content:center;color:var(--hs-brass-soft)}
.hs-info-label{font-size:11px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:var(--hs-brass);margin:0}
.hs-info-val{font-size:14px;color:var(--hs-linen);margin:4px 0 0;line-height:1.4}
.hs-link{color:var(--hs-brass-soft);text-decoration:none;transition:color .2s}
.hs-link:hover{color:var(--hs-linen)}

.hs-final{position:relative;padding:100px 0}
@media(min-width:768px){.hs-final{padding:120px 0}}
.hs-final-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.hs-final-overlay{position:absolute;inset:0;z-index:1;
  background:linear-gradient(135deg,rgba(29,23,20,.92) 0%,rgba(122,31,43,.75) 50%,rgba(29,23,20,.92) 100%)}
.hs-final-grain{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:.08;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
.hs-final-in{max-width:820px;margin:0 auto;text-align:center;position:relative;z-index:2}
.hs-final .hs-h2{color:var(--hs-linen)}
.hs-final .hs-sub{color:rgba(250,246,239,.8);max-width:560px;margin:0 auto}

.hs-dot-pulse{animation:hs-pulse 2s ease-in-out infinite}
@keyframes hs-pulse{0%,100%{opacity:1}50%{opacity:.45}}

.hs-inner a:focus-visible,.hs-inner input:focus-visible,.hs-inner button:focus-visible{outline:2px solid var(--hs-brass);outline-offset:2px}
`;