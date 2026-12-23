"use client";

/**
 * Randolph's Upholstery & Interiors — Services page.
 * One self-contained component: hero, sticky jump-nav with scroll-spy,
 * six independent service sections (each its own function), window-treatment
 * grid, pricing note and final CTA. Dark tufted theme, SVG icons only.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BUSINESS } from "@/lib/site";

declare module "react" {
  interface StyleHTMLAttributes<T> { href?: string; precedence?: string }
  interface LinkHTMLAttributes<T> { precedence?: string }
}

/* ------------------------------ data ------------------------------ */

const SECTION_IDS = [
  "reupholstery",
  "antique-restoration",
  "custom-furniture",
  "cushions",
  "marine-commercial",
  "window-treatments",
] as const;

const NAV_LABELS: Record<(typeof SECTION_IDS)[number], string> = {
  reupholstery: "Reupholstery",
  "antique-restoration": "Antique Restoration",
  "custom-furniture": "Custom Furniture",
  cushions: "Cushions",
  "marine-commercial": "Marine & Commercial",
  "window-treatments": "Window Treatments",
};

const IMG = {
  hero: "images/Services/img-services-hero.webp",
  reupholstery: "images/Services/img1.webp",
  antique: "images/Services/img2.webp",
  custom: "images/Services/img3.webp",
  cushions: "images/Services/img4.webp",
  marine: "images/Services/img5.webp",
  window: "images/Services/img6.webp",
  cta: "images/Home/img-cta.webp",
};

const WINDOW_ITEMS = [
  { icon: "drape", name: "Draperies", desc: "Custom panels and linings, measured and sewn for your windows." },
  { icon: "blind", name: "Blinds", desc: "Sized-to-fit horizontal blinds for light control and privacy." },
  { icon: "shutter", name: "Shutters", desc: "Interior shutters built to your exact window measurements." },
  { icon: "vertical", name: "Vertical Shades", desc: "Vertical solutions for sliding doors and wide windows." },
  { icon: "cellular", name: "Cellular Shades", desc: "Honeycomb shades that add insulation and soften light." },
  { icon: "roman", name: "Roman Shades", desc: "Flat-folding fabric shades, tailored to your room." },
  { icon: "palette", name: "Decorating Assistance", desc: "Help choosing fabrics, colors and finishes that suit your home." },
];

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap";

/* ------------------------------ icons ------------------------------ */

function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const c = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
  switch (name) {
    case "sofa": return (<svg className={className} {...c}><path d="M4 18v-3a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3" /><path d="M2 18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v1Z" /><path d="M6 12V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" /></svg>);
    case "antique": return (<svg className={className} {...c}><path d="M12 2 4 6v6c0 5 3.5 9 8 10 4.5-1 8-5 8-10V6l-8-4Z" /><path d="M9 12h6" /><path d="M12 9v6" /></svg>);
    case "ruler": return (<svg className={className} {...c}><path d="M3 17 17 3l4 4L7 21l-4-4Z" /><path d="M7 17l2-2" /><path d="M10 14l2-2" /><path d="M13 11l2-2" /></svg>);
    case "cushion": return (<svg className={className} {...c}><rect x="3" y="8" width="18" height="10" rx="3" /><path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" /><path d="M7 13h10" /></svg>);
    case "boat": return (<svg className={className} {...c}><path d="M3 17c3 2 6 2 9 2s6 0 9-2" /><path d="M5 17 3 21h18l-2-4" /><path d="M12 4v10" /><path d="M12 4 7 9" /><path d="M12 4l5 5" /></svg>);
    case "curtain": return (<svg className={className} {...c}><path d="M4 4v16" /><path d="M20 4v16" /><path d="M4 4c3 3 5 3 8 0s5-3 8 0" /><path d="M4 10c3 3 5 3 8 0s5-3 8 0" /><path d="M4 16c3 3 5 3 8 0s5-3 8 0" /></svg>);
    case "drape": return (<svg className={className} {...c}><path d="M4 3h16" /><path d="M6 3c0 6-1 12-2 18" /><path d="M18 3c0 6 1 12 2 18" /><path d="M12 3v18" /></svg>);
    case "blind": return (<svg className={className} {...c}><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M4 8h16" /><path d="M4 12h16" /><path d="M4 16h16" /></svg>);
    case "shutter": return (<svg className={className} {...c}><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M12 3v18" /><path d="M6 8h4" /><path d="M6 12h4" /><path d="M14 8h4" /><path d="M14 12h4" /></svg>);
    case "vertical": return (<svg className={className} {...c}><path d="M4 3h16" /><path d="M7 3v18" /><path d="M11 3v18" /><path d="M15 3v18" /><path d="M19 3v14" /></svg>);
    case "cellular": return (<svg className={className} {...c}><path d="M4 4h16" /><path d="m4 8 4 3 4-3 4 3 4-3" /><path d="m4 13 4 3 4-3 4 3 4-3" /><path d="M4 20h16" /></svg>);
    case "roman": return (<svg className={className} {...c}><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M4 9h16" /><path d="M4 14h16" /><path d="M4 18h16" /></svg>);
    case "palette": return (<svg className={className} {...c}><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-.5-2 1-2h2a4 4 0 0 0 4-4c0-5-4-10-9-10Z" /><circle cx="8" cy="10" r="1" /><circle cx="12" cy="7" r="1" /><circle cx="16" cy="10" r="1" /></svg>);
    case "check": return (<svg className={className} {...c}><path d="m5 12 5 5L20 7" /></svg>);
    case "arrow": return (<svg className={className} {...c}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
    case "phone": return (<svg className={className} {...c}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" /></svg>);
    case "tag": return (<svg className={className} {...c}><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z" /><circle cx="8" cy="8" r="1.5" /></svg>);
    case "spark": return (<svg className={className} {...c}><path d="M12 3v4" /><path d="M12 17v4" /><path d="M3 12h4" /><path d="M17 12h4" /><path d="m5.6 5.6 2.8 2.8" /><path d="m15.6 15.6 2.8 2.8" /><path d="m5.6 18.4 2.8-2.8" /><path d="m15.6 8.4 2.8-2.8" /></svg>);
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
      { threshold: 0.08, rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, v];
}

function useScrollSpy(ids: readonly string[]): string {
  const [active, setActive] = useState<string>(ids[0]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-35% 0px -60% 0px" },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids]);
  return active;
}

/* ------------------------------ shared pieces ------------------------------ */

function PricingNote() {
  return (
    <p className="sv-note">
      <span className="sv-note-icon"><Icon name="tag" className="w-4 h-4" /></span>
      Every piece is different — pricing is quoted by the shop after review. [Confirm with client]
    </p>
  );
}

function SectionCTA() {
  return (
    <div className="sv-cta-row">
      <Link href="/free-estimate" className="sv-btn-p">Get a Free Estimate <Icon name="arrow" className="w-4 h-4" /></Link>
      <a href={BUSINESS.phoneHref} className="sv-btn-g"><Icon name="phone" className="w-4 h-4" /> {BUSINESS.phone}</a>
    </div>
  );
}

type LayoutProps = {
  id: string; num: string; icon: string; title: string; lead: string; body: string;
  features: string[]; img: string; alt: string; reverse?: boolean; children?: React.ReactNode;
};

function ServiceLayout({ id, num, icon, title, lead, body, features, img, alt, reverse, children }: LayoutProps) {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} id={id} className="sv-section">
      <div className={`sv-inner sv-split ${reverse ? "sv-reverse" : ""}`}>
        <div className={`sv-media ${v ? "sv-reveal" : ""}`}>
          <div className="sv-media-frame">
            <img src={img} alt={alt} loading="lazy" decoding="async" />
            <div className="sv-media-shade" />
            <span className="sv-media-icon"><Icon name={icon} className="w-5 h-5" /></span>
            <span className="sv-media-num">{num}</span>
            <span className="sv-media-sample">Sample photo – real project photos from client</span>
          </div>
        </div>
        <div className={`sv-copy ${v ? "sv-reveal" : ""}`} style={{ animationDelay: "0.12s" }}>
          <p className="sv-eyebrow"><span className="sv-eyebrow-num">{num}</span> {NAV_LABELS[id as keyof typeof NAV_LABELS]}</p>
          <h2 className="sv-h2">{title}</h2>
          <p className="sv-lead">{lead}</p>
          <p className="sv-body">{body}</p>
          <ul className="sv-features">
            {features.map((f, i) => (
              <li key={f} className={v ? "sv-reveal" : ""} style={{ animationDelay: `${0.2 + i * 0.07}s` }}>
                <span className="sv-check"><Icon name="check" className="w-3.5 h-3.5" /></span>{f}
              </li>
            ))}
          </ul>
          {children}
          <SectionCTA />
          <PricingNote />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ hero ------------------------------ */

function ServiceHero() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="sv-hero">
      <div aria-hidden className="sv-glow sv-glow--brass" />
      <div aria-hidden className="sv-glow sv-glow--wine" />
      <div className="sv-inner sv-hero-in">
        <div className={`sv-hero-copy ${v ? "sv-reveal" : ""}`}>
          <p className="sv-eyebrow"><span aria-hidden className="sv-stitch" /> The Workshop · Est. 1973 <span aria-hidden className="sv-stitch" /></p>
          <h1 className="sv-h1">Upholstery &amp; Restoration, <em>Done by Hand</em></h1>
          <p className="sv-hero-sub">
            Six crafts under one roof in Whitman, Massachusetts — from a single dining
            chair to a full room of draperies, every piece is handled by a master
            upholsterer with decades in the trade.
          </p>
          <div className="sv-cta-row">
            <Link href="/free-estimate" className="sv-btn-p">Get a Free Estimate <Icon name="arrow" className="w-4 h-4" /></Link>
            <a href={BUSINESS.phoneHref} className="sv-btn-g"><Icon name="phone" className="w-4 h-4" /> {BUSINESS.phone}</a>
          </div>
          <p className="sv-hero-trust">
            <span>Master Upholsterer</span><span aria-hidden className="sv-diamond">◆</span>
            <span>In the trade since 1973</span><span aria-hidden className="sv-diamond">◆</span>
            <span>Whitman, MA</span>
          </p>
        </div>
        <div className={`sv-hero-visual ${v ? "sv-reveal" : ""}`} style={{ animationDelay: "0.2s" }}>
          <div aria-hidden className="sv-ring" />
          <div className="sv-arch">
            <img src={IMG.hero} alt="Sample photo: a warmly lit restored armchair beside a brass floor lamp" decoding="async" />
            <div aria-hidden className="sv-arch-shade" />
            <span className="sv-media-sample">Sample photo – real project photos from client</span>
          </div>
          <div className="sv-years">
            <Icon name="spark" className="w-5 h-5" />
            <span>50+ Years<br />of Craft</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ jump nav ------------------------------ */

function JumpNav() {
  const active = useScrollSpy(SECTION_IDS);
  const jump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  };
  return (
    <nav aria-label="Service sections" className="sv-jump">
      <div className="sv-inner sv-jump-in">
        <div className="sv-jump-list">
          {SECTION_IDS.map((id, i) => (
            <a key={id} href={`#${id}`} onClick={(e) => jump(e, id)}
              aria-current={active === id ? "true" : undefined}
              className={`sv-jump-link ${active === id ? "sv-jump-active" : ""}`}>
              <span className="sv-jump-num">{String(i + 1).padStart(2, "0")}</span>
              {NAV_LABELS[id]}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

/* ------------------------------ 1–6 sections ------------------------------ */

function ReupholsterySection() {
  return (
    <ServiceLayout
      id="reupholstery" num="01" icon="sofa"
      title="Furniture Reupholstery"
      lead="Your frame stays — everything tired gets replaced."
      body="We strip the old fabric and padding, inspect and tighten the frame, renew webbing and springs, then cut new cushions and fit your chosen fabric by hand. The piece you love comes back comfortable, solid and ready for another few decades."
      features={["Frame inspection & tightening", "New webbing & spring support", "Fresh foam or down cushions", "Fabric fitted and finished by hand"]}
      img={IMG.reupholstery} alt="Sample photo: a reupholstered sofa in deep green velvet"
    />
  );
}

function AntiqueSection() {
  return (
    <ServiceLayout
      id="antique-restoration" num="02" icon="antique" reverse
      title="Antique Restoration"
      lead="Restoration that respects the piece's history."
      body="Antiques are stripped carefully and rebuilt with period-respectful materials and techniques, so the original character survives. We also guide you toward fabrics that suit the piece's era — mohair and velvet are classic choices for antique frames."
      features={["Careful stripping of old covers", "Period-respectful materials", "Original character preserved", "Guidance on antique-suited fabrics"]}
      img={IMG.antique} alt="Sample photo: a classic leather sofa with aged character"
    />
  );
}

function CustomSection() {
  return (
    <ServiceLayout
      id="custom-furniture" num="03" icon="ruler"
      title="Custom-made Furniture"
      lead="Built to your measurements, your style, your fabric."
      body="When nothing off the shelf fits, we build it. Seating, benches and one-off pieces are made in our Whitman workshop around your dimensions, your chosen fabric and the way you actually live with the piece."
      features={["Made to your measurements", "Your choice of fabric & finish", "Built in our Whitman workshop", "Designed around how you live"]}
      img={IMG.custom} alt="Sample photo: a tailored accent chair in a styled interior"
    />
  );
}

function CushionsSection() {
  return (
    <ServiceLayout
      id="cushions" num="04" icon="cushion" reverse
      title="Replacement Cushions"
      lead="New life for sagging seats."
      body="Cushions lose their shape long before the frame does. We cut replacement foam, down or down-and-feather fills to your existing covers — seat, back and accent cushions for sofas, chairs and window seats."
      features={["Foam, down or down-and-feather", "Cut to your existing covers", "Seat, back and accent cushions", "Refills for sofas and chairs"]}
      img={IMG.cushions} alt="Sample photo: plump replacement cushions in warm neutral fabric"
    />
  );
}

function MarineSection() {
  return (
    <ServiceLayout
      id="marine-commercial" num="05" icon="boat"
      title="Marine & Commercial Upholstery"
      lead="Upholstery that works beyond the living room."
      body="Boat seating, office and contract chairs, and mobile-home furniture all get the same hand-built care as household pieces. For wet or high-sun environments we can guide you to indoor/outdoor performance fabrics such as Sunbrella."
      features={["Boat seating & interiors", "Office and contract seating", "Mobile home furniture", "Outdoor-rated fabric options"]}
      img={IMG.marine} alt="Sample photo: a boat deck with upholstered seating"
    />
  );
}

function WindowSection() {
  return (
    <ServiceLayout
      id="window-treatments" num="06" icon="curtain" reverse
      title="Window Treatments"
      lead="Drapery and shade work, measured and made for your windows."
      body="From sewn draperies to fitted shades, we measure, make and install window coverings that suit the room — and help you choose colors and fabrics that tie the whole space together."
      features={["Measured & made for your windows", "Sewn draperies and linings", "Fitted shades and shutters", "Decorating assistance included"]}
      img={IMG.window} alt="Sample photo: a sunlit room with tailored window coverings"
    >
      <div className="sv-window-grid">
        {WINDOW_ITEMS.map((w, i) => (
          <div key={w.name} className="sv-window-card">
            <span className="sv-window-icon"><Icon name={w.icon} className="w-5 h-5" /></span>
            <h3 className="sv-window-name">{w.name}</h3>
            <p className="sv-window-desc">{w.desc}</p>
          </div>
        ))}
      </div>
    </ServiceLayout>
  );
}

/* ------------------------------ final CTA ------------------------------ */

function FinalCTA() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="sv-final">
      <img className="sv-final-bg" src={IMG.cta} alt="" aria-hidden loading="lazy" decoding="async" />
      <div aria-hidden className="sv-final-overlay" />
      <div className={`sv-inner sv-final-in ${v ? "sv-reveal" : ""}`}>
        <p className="sv-eyebrow sv-eyebrow--light">Not sure which service fits?</p>
        <h2 className="sv-h2 sv-h2--light">Send Photos. We'll Tell You What's Possible.</h2>
        <p className="sv-final-sub">
          A few pictures and a short note are enough to start. The shop replies with a
          free, no-obligation estimate.
        </p>
        <div className="sv-cta-row sv-cta-row--center">
          <Link href="/free-estimate" className="sv-btn-light">Get a Free Estimate <Icon name="arrow" className="w-4 h-4" /></Link>
          <a href={BUSINESS.phoneHref} className="sv-btn-ghost"><Icon name="phone" className="w-4 h-4" /> {BUSINESS.phone}</a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ composed page ------------------------------ */

export default function ServicesPage() {
  return (
    <>
      <style href="sv-services-css" precedence="medium">{CSS}</style>
      <link rel="stylesheet" precedence="default" href={FONT_URL} />
      <ServiceHero />
      <JumpNav />
      <ReupholsterySection />
      <AntiqueSection />
      <CustomSection />
      <CushionsSection />
      <MarineSection />
      <WindowSection />
      <FinalCTA />
    </>
  );
}

/* ------------------------------ styles ------------------------------ */

const CSS = `
:root{
  --sv-burgundy:#7A1F2B; --sv-burgundy-deep:#5E1620; --sv-walnut:#6B4A32;
  --sv-brass:#B98A3E; --sv-brass-soft:#D8B36A; --sv-linen:#FAF6EF; --sv-deep:#1D1714;
  --sv-bg:#241C18;
  --sv-serif:"Playfair Display",Georgia,"Times New Roman",serif;
  --sv-sans:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
}
.sv-inner{max-width:1200px;margin:0 auto;padding:0 20px;position:relative;z-index:2}
@media(min-width:640px){.sv-inner{padding:0 28px}}
@media(min-width:1024px){.sv-inner{padding:0 40px}}

/* tufted dark base */
.sv-hero,.sv-section,.sv-final{
  position:relative;overflow:hidden;color:var(--sv-linen);
  font-family:var(--sv-sans);
  background-color:var(--sv-bg);
  background-image:
    radial-gradient(ellipse 90% 70% at 70% 18%, rgba(185,138,62,.06), transparent 60%),
    radial-gradient(ellipse 70% 60% at 12% 88%, rgba(122,31,43,.12), transparent 65%),
    repeating-linear-gradient(45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    repeating-linear-gradient(-45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    radial-gradient(circle at 48px 48px, rgba(0,0,0,.5) 0 3px, rgba(255,255,255,.04) 4px, transparent 6px);
  background-size:auto,auto,auto,auto,96px 96px;
}
.sv-section{padding:72px 0;scroll-margin-top:130px}
@media(min-width:768px){.sv-section{padding:96px 0}}
.sv-section + .sv-section{border-top:1px solid rgba(185,138,62,.14)}

.sv-glow{position:absolute;border-radius:50%;filter:blur(120px);pointer-events:none;z-index:0}
.sv-glow--brass{top:-140px;right:-10%;width:440px;height:440px;background:rgba(185,138,62,.09)}
.sv-glow--wine{bottom:-22%;left:-8%;width:400px;height:400px;background:rgba(122,31,43,.16)}

/* type */
.sv-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 14px;font-size:12px;font-weight:600;
  letter-spacing:.26em;text-transform:uppercase;color:var(--sv-brass)}
.sv-eyebrow--light{color:rgba(250,246,239,.75);justify-content:center}
.sv-eyebrow-num{font-family:var(--sv-serif);color:rgba(250,246,239,.45);letter-spacing:.1em}
.sv-stitch{height:1px;width:44px;flex:none;
  background-image:repeating-linear-gradient(90deg,var(--sv-brass) 0 5px,transparent 5px 10px)}
.sv-h1{margin:0;font-family:var(--sv-serif);font-weight:500;line-height:1.05;
  font-size:clamp(2.4rem,5.4vw,4.2rem);color:var(--sv-linen)}
.sv-h1 em{display:block;font-style:italic;color:var(--sv-brass-soft)}
.sv-h2{margin:0 0 14px;font-family:var(--sv-serif);font-weight:500;line-height:1.12;
  font-size:clamp(1.7rem,3.4vw,2.5rem);color:var(--sv-linen)}
.sv-h2--light{color:var(--sv-linen)}
.sv-lead{margin:0 0 12px;font-family:var(--sv-serif);font-style:italic;font-size:18px;color:var(--sv-brass-soft)}
.sv-body{margin:0;font-size:15px;line-height:1.7;color:rgba(250,246,239,.72)}

/* buttons */
.sv-cta-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.sv-cta-row--center{justify-content:center}
.sv-btn-p,.sv-btn-g,.sv-btn-light,.sv-btn-ghost{display:inline-flex;align-items:center;gap:8px;
  justify-content:center;min-height:48px;padding:0 22px;border-radius:10px;font-size:15px;
  font-weight:600;text-decoration:none;transition:transform .25s,box-shadow .25s,filter .25s,background .25s,border-color .25s}
.sv-btn-p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--sv-linen);
  box-shadow:0 10px 26px -12px rgba(122,31,43,.9)}
.sv-btn-p:hover{transform:translateY(-2px);filter:brightness(1.12);box-shadow:0 16px 34px -12px rgba(122,31,43,1)}
.sv-btn-g{border:1px solid rgba(185,138,62,.55);color:var(--sv-linen)}
.sv-btn-g:hover{background:rgba(185,138,62,.12);border-color:var(--sv-brass);transform:translateY(-2px)}
.sv-btn-light{background:var(--sv-linen);color:var(--sv-burgundy);box-shadow:0 10px 26px -12px rgba(0,0,0,.5)}
.sv-btn-light:hover{transform:translateY(-2px);filter:brightness(1.05)}
.sv-btn-ghost{border:1px solid rgba(250,246,239,.4);color:var(--sv-linen)}
.sv-btn-ghost:hover{background:rgba(250,246,239,.1);border-color:var(--sv-linen);transform:translateY(-2px)}
.sv-btn-p:active,.sv-btn-g:active,.sv-btn-light:active,.sv-btn-ghost:active{transform:translateY(0)}

/* reveal */
.sv-reveal{opacity:0;transform:translateY(26px);animation:sv-fade-up .8s cubic-bezier(.22,.61,.36,1) forwards}
@keyframes sv-fade-up{to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.sv-reveal{animation:none;opacity:1;transform:none}}

/* hero */
.sv-hero{padding:72px 0 84px}
@media(min-width:1024px){.sv-hero{padding:96px 0 104px}}
.sv-hero-in{display:grid;gap:56px;align-items:center;grid-template-columns:1fr}
@media(min-width:1024px){.sv-hero-in{grid-template-columns:1.05fr .95fr;gap:64px}}
.sv-hero-sub{margin:22px 0 0;max-width:52ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.75)}
.sv-hero-trust{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin:30px 0 0;
  font-size:13px;letter-spacing:.14em;color:rgba(250,246,239,.8)}
.sv-diamond{color:var(--sv-brass);font-size:12px}
.sv-hero-visual{position:relative;max-width:480px;margin:0 auto;width:100%}
.sv-ring{position:absolute;inset:-16px;border:1px solid rgba(185,138,62,.45);
  border-radius:999px 999px 26px 26px;pointer-events:none}
.sv-arch{position:relative;aspect-ratio:4/5;overflow:hidden;border-radius:999px 999px 22px 22px;
  box-shadow:0 30px 60px -20px rgba(0,0,0,.75),inset 0 0 0 1px rgba(185,138,62,.3)}
.sv-arch img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  transition:transform 1.4s cubic-bezier(.22,.61,.36,1)}
.sv-arch:hover img{transform:scale(1.04)}
.sv-arch-shade{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(to top,rgba(29,23,20,.7),transparent 45%,rgba(29,23,20,.2))}
.sv-years{position:absolute;top:-18px;right:0;z-index:5;display:flex;align-items:center;gap:10px;
  padding:12px 16px;border-radius:12px;color:var(--sv-brass-soft);
  background:rgba(29,23,20,.85);border:1px solid rgba(185,138,62,.4);backdrop-filter:blur(8px);
  box-shadow:0 18px 34px -14px rgba(0,0,0,.7)}
@media(min-width:1024px){.sv-years{right:-24px}}
.sv-years span{font-size:13px;font-weight:600;line-height:1.2;color:var(--sv-linen)}

/* jump nav */
.sv-jump{position:sticky;top:64px;z-index:30;background:rgba(29,23,20,.92);backdrop-filter:blur(10px);
  border-top:1px solid rgba(185,138,62,.2);border-bottom:1px solid rgba(185,138,62,.2)}
.sv-jump-in{display:flex;align-items:center;gap:16px;padding-top:10px;padding-bottom:10px}
.sv-jump-list{display:flex;gap:6px;overflow-x:auto;flex:1;scrollbar-width:thin;
  scrollbar-color:var(--sv-walnut) transparent;padding:2px}
.sv-jump-list::-webkit-scrollbar{height:6px}
.sv-jump-list::-webkit-scrollbar-thumb{background:var(--sv-walnut);border-radius:6px}
.sv-jump-link{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;min-height:44px;
  padding:0 14px;border-radius:999px;font-size:13px;font-weight:600;text-decoration:none;
  color:rgba(250,246,239,.7);border:1px solid transparent;transition:color .2s,background .2s,border-color .2s}
.sv-jump-link:hover{color:var(--sv-linen);background:rgba(185,138,62,.1)}
.sv-jump-active{color:var(--sv-brass-soft);background:rgba(185,138,62,.14);border-color:rgba(185,138,62,.45)}
.sv-jump-num{font-family:var(--sv-serif);font-size:12px;color:rgba(250,246,239,.4)}
.sv-jump-active .sv-jump-num{color:var(--sv-brass)}
.sv-jump-cta{display:none;min-height:44px;padding:0 18px;font-size:14px}
@media(min-width:1024px){.sv-jump-cta{display:inline-flex}}

/* split sections */
.sv-split{display:grid;gap:40px;align-items:center;grid-template-columns:1fr}
@media(min-width:1024px){.sv-split{grid-template-columns:.92fr 1.08fr;gap:64px}
  .sv-reverse .sv-media{order:2}.sv-reverse .sv-copy{order:1}}
.sv-media-frame{position:relative;aspect-ratio:4/3;overflow:hidden;border-radius:18px;
  box-shadow:0 26px 52px -18px rgba(0,0,0,.7),inset 0 0 0 1px rgba(185,138,62,.3)}
.sv-media-frame img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  transition:transform .9s cubic-bezier(.22,.61,.36,1)}
.sv-media-frame:hover img{transform:scale(1.06)}
.sv-media-shade{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(to top,rgba(29,23,20,.85) 0%,rgba(29,23,20,.15) 45%,transparent 75%)}
.sv-media-icon{position:absolute;top:14px;left:14px;width:40px;height:40px;border-radius:10px;
  background:rgba(29,23,20,.8);backdrop-filter:blur(6px);border:1px solid rgba(185,138,62,.45);
  display:flex;align-items:center;justify-content:center;color:var(--sv-brass-soft)}
.sv-media-num{position:absolute;top:14px;right:14px;font-family:var(--sv-serif);font-size:12px;
  letter-spacing:.12em;color:rgba(250,246,239,.85);background:rgba(29,23,20,.8);
  backdrop-filter:blur(6px);padding:4px 10px;border-radius:6px;border:1px solid rgba(185,138,62,.25)}
.sv-media-sample{position:absolute;left:14px;bottom:12px;font-size:12px;letter-spacing:.03em;
  color:rgba(250,246,239,.8);background:rgba(29,23,20,.78);padding:4px 9px;border-radius:5px}

/* features */
.sv-features{list-style:none;margin:22px 0 0;padding:0;display:grid;gap:10px;grid-template-columns:1fr}
@media(min-width:640px){.sv-features{grid-template-columns:repeat(2,1fr)}}
.sv-features li{display:flex;align-items:flex-start;gap:10px;font-size:14px;line-height:1.5;
  color:rgba(250,246,239,.8)}
.sv-check{flex:none;width:22px;height:22px;margin-top:1px;border-radius:50%;
  background:rgba(122,31,43,.55);border:1px solid rgba(185,138,62,.4);color:var(--sv-brass-soft);
  display:flex;align-items:center;justify-content:center}

/* pricing note */
.sv-note{display:flex;align-items:flex-start;gap:10px;margin:22px 0 0;padding:12px 14px;
  border-radius:10px;font-size:13px;line-height:1.55;color:rgba(250,246,239,.7);
  background:rgba(185,138,62,.07);border:1px dashed rgba(185,138,62,.4)}
.sv-note-icon{flex:none;width:26px;height:26px;border-radius:8px;background:rgba(185,138,62,.15);
  border:1px solid rgba(185,138,62,.35);color:var(--sv-brass-soft);
  display:flex;align-items:center;justify-content:center}

/* window grid */
.sv-window-grid{display:grid;gap:12px;margin-top:26px;grid-template-columns:1fr}
@media(min-width:640px){.sv-window-grid{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1280px){.sv-window-grid{grid-template-columns:repeat(3,1fr)}}
.sv-window-card{padding:16px;border-radius:12px;background:rgba(29,23,20,.55);
  border:1px solid rgba(185,138,62,.2);backdrop-filter:blur(6px);
  transition:transform .3s,border-color .3s,background .3s}
.sv-window-card:hover{transform:translateY(-4px);border-color:rgba(185,138,62,.5);background:rgba(29,23,20,.75)}
.sv-window-icon{width:36px;height:36px;border-radius:9px;background:rgba(185,138,62,.12);
  border:1px solid rgba(185,138,62,.3);color:var(--sv-brass-soft);
  display:flex;align-items:center;justify-content:center;margin-bottom:10px}
.sv-window-name{margin:0 0 6px;font-family:var(--sv-serif);font-size:16px;font-weight:500;color:var(--sv-linen)}
.sv-window-desc{margin:0;font-size:13px;line-height:1.55;color:rgba(250,246,239,.65)}

/* final CTA */
.sv-final{padding:96px 0}
@media(min-width:768px){.sv-final{padding:120px 0}}
.sv-final-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.sv-final-overlay{position:absolute;inset:0;z-index:1;
  background:linear-gradient(135deg,rgba(29,23,20,.93) 0%,rgba(122,31,43,.78) 50%,rgba(29,23,20,.93) 100%)}
.sv-final-in{max-width:760px;margin:0 auto;text-align:center}
.sv-final-sub{margin:16px auto 0;max-width:56ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.8)}

/* focus */
.sv-inner a:focus-visible,.sv-jump a:focus-visible{outline:2px solid var(--sv-brass);outline-offset:2px}
`;