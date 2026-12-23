"use client";

/**
 * Randolph's Upholstery & Interiors — How It Works page.
 * One self-contained component: hero, sticky section nav with scroll-spy,
 * eight-step restoration timeline (each step its own function), fabric
 * selection, pickup & delivery (distance-priced), turnaround placeholder,
 * and final CTA. Dark tufted theme, SVG icons only, no invented facts.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BUSINESS } from "@/lib/site";

declare module "react" {
  interface StyleHTMLAttributes<T> { href?: string; precedence?: string }
  interface LinkHTMLAttributes<T> { precedence?: string }
}

/* ------------------------------ data ------------------------------ */

const NAV_IDS = ["process", "fabric", "pickup"] as const;
const NAV_LABELS: Record<(typeof NAV_IDS)[number], string> = {
  process: "The 8 Steps",
  fabric: "Choosing Fabric",
  pickup: "Pickup & Delivery",
};

const IMG = {
  hero: "images/How/img-how-hero.webp",
  cta: "images/Home/img-cta.webp",
};

const STYLE_GUIDE = [
  { style: "Victorian & French Provincial", fabric: "Brocade" },
  { style: "Queen Anne", fabric: "Damask" },
  { style: "Antique frames", fabric: "Mohair" },
  { style: "Channels & tufting", fabric: "Velvet" },
  { style: "Country style", fabric: "Linen" },
  { style: "Contemporary", fabric: "Chenille" },
  { style: "Indoor / outdoor", fabric: "Sunbrella" },
];

const BRANDS = ["Robert Allen", "Kravet", "Duralee", "Greenhouse", "Charlotte Fabrics", "Stroheim"];

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap";

/* ------------------------------ icons ------------------------------ */

function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const c = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
  switch (name) {
    case "scissors": return (<svg className={className} {...c}><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M8.5 7.5 20 19" /><path d="M8.5 16.5 20 5" /></svg>);
    case "clamp": return (<svg className={className} {...c}><path d="M6 4v16" /><path d="M6 8h10a2 2 0 0 1 0 4H6" /><path d="M6 16h8a2 2 0 0 0 0-4H6" /></svg>);
    case "weave": return (<svg className={className} {...c}><path d="M4 8h16" /><path d="M4 12h16" /><path d="M4 16h16" /><path d="M8 4v16" /><path d="M12 4v16" /><path d="M16 4v16" /></svg>);
    case "coil": return (<svg className={className} {...c}><path d="M6 4c2 0 3 2 3 4s-1 4-3 4 3 2 3 4-1 4-3 4" /><path d="M18 4c-2 0-3 2-3 4s1 4 3 4-3 2-3 4 1 4 3 4" /></svg>);
    case "cushion": return (<svg className={className} {...c}><rect x="3" y="8" width="18" height="10" rx="3" /><path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" /><path d="M7 13h10" /></svg>);
    case "wood": return (<svg className={className} {...c}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10c4 1 8-1 12 0s4 1 6 0" /><path d="M3 14c4 1 8-1 12 0s4 1 6 0" /></svg>);
    case "needle": return (<svg className={className} {...c}><path d="M4 20 20 4" /><circle cx="5" cy="19" r="2" /><path d="M14 10l-4 4" /></svg>);
    case "badge": return (<svg className={className} {...c}><path d="M12 2 4 6v6c0 5 3.5 9 8 10 4.5-1 8-5 8-10V6l-8-4Z" /><path d="m9 12 2 2 4-4" /></svg>);
    case "check": return (<svg className={className} {...c}><path d="m5 12 5 5L20 7" /></svg>);
    case "arrow": return (<svg className={className} {...c}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
    case "phone": return (<svg className={className} {...c}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" /></svg>);
    case "pin": return (<svg className={className} {...c}><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>);
    case "home": return (<svg className={className} {...c}><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></svg>);
    case "truck": return (<svg className={className} {...c}><path d="M3 7h11v9H3Z" /><path d="M14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></svg>);
    case "clock": return (<svg className={className} {...c}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
    case "swatch": return (<svg className={className} {...c}><path d="M4 4h7v16H4Z" /><path d="M11 8h7v12h-7" /><path d="M18 12h2v8h-2" /><path d="M7 17h.01" /></svg>);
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

/* ------------------------------ shared notes ------------------------------ */

function TurnaroundNote() {
  return (
    <p className="hw-note">
      <span className="hw-note-icon"><Icon name="clock" className="w-4 h-4" /></span>
      Turnaround time: [Confirm with client] — we confirm timing once we have seen the piece.
    </p>
  );
}

function DistanceNote() {
  return (
    <p className="hw-note">
      <span className="hw-note-icon"><Icon name="pin" className="w-4 h-4" /></span>
      Pick-up and delivery are priced by distance. [Confirm with client]
    </p>
  );
}

/* ------------------------------ hero ------------------------------ */

function ProcessHero() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="hw-hero">
      <div aria-hidden className="hw-glow hw-glow--brass" />
      <div aria-hidden className="hw-glow hw-glow--wine" />
      <div className="hw-inner hw-hero-in">
        <div className={`hw-hero-copy ${v ? "hw-reveal" : ""}`}>
          <p className="hw-eyebrow"><span aria-hidden className="hw-stitch" /> The Restoration Process <span aria-hidden className="hw-stitch" /></p>
          <h1 className="hw-h1">From Stripped Frame to <em>Finished Piece</em></h1>
          <p className="hw-hero-sub">
            Every restoration follows the same careful order: strip, inspect, rebuild,
            re-cover, then check again. Here is exactly what happens to your furniture
            in our Whitman workshop — step by step, by hand.
          </p>
          <div className="hw-cta-row">
            <Link href="/free-estimate" className="hw-btn-p">Get a Free Estimate <Icon name="arrow" className="w-4 h-4" /></Link>
            <a href={BUSINESS.phoneHref} className="hw-btn-g"><Icon name="phone" className="w-4 h-4" /> {BUSINESS.phone}</a>
          </div>
          <p className="hw-hero-trust">
            <span>Master Upholsterer</span><span aria-hidden className="hw-diamond">◆</span>
            <span>In the trade since 1973</span><span aria-hidden className="hw-diamond">◆</span>
            <span>Whitman, MA</span>
          </p>
        </div>
        <div className={`hw-hero-visual ${v ? "hw-reveal" : ""}`} style={{ animationDelay: "0.2s" }}>
          <div aria-hidden className="hw-ring" />
          <div className="hw-arch">
            <img src={IMG.hero} alt="Sample photo: a warmly lit restored armchair beside a brass floor lamp" decoding="async" />
            <div aria-hidden className="hw-arch-shade" />
            <span className="hw-sample">Sample photo – real workshop photos from client</span>
          </div>
          <div className="hw-years">
            <Icon name="spark" className="w-5 h-5" />
            <span>8 Careful<br />Steps</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ sticky nav ------------------------------ */

function SectionNav() {
  const active = useScrollSpy(NAV_IDS);
  const jump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  };
  return (
    <nav aria-label="Page sections" className="hw-jump">
      <div className="hw-inner hw-jump-in">
        <div className="hw-jump-list">
          {NAV_IDS.map((id) => (
            <a key={id} href={`#${id}`} onClick={(e) => jump(e, id)}
              aria-current={active === id ? "true" : undefined}
              className={`hw-jump-link ${active === id ? "hw-jump-active" : ""}`}>
              {NAV_LABELS[id]}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

/* ------------------------------ step layout + 8 steps ------------------------------ */

type StepProps = { n: string; icon: string; title: string; text: string; checks: string[]; delay: number };

function StepRow({ n, icon, title, text, checks, delay }: StepProps) {
  const [ref, v] = useReveal<HTMLLIElement>();
  return (
    <li ref={ref} className={`hw-step ${v ? "hw-reveal" : ""}`} style={{ animationDelay: `${delay}s` }}>
      <span className="hw-step-node" aria-hidden><Icon name={icon} className="w-4 h-4" /></span>
      <div className="hw-step-card">
        <div className="hw-step-head">
          <span className="hw-step-num">{n}</span>
          <h3 className="hw-step-title">{title}</h3>
        </div>
        <p className="hw-step-text">{text}</p>
        <ul className="hw-step-checks">
          {checks.map((c) => (
            <li key={c}><span className="hw-check"><Icon name="check" className="w-3 h-3" /></span>{c}</li>
          ))}
        </ul>
      </div>
    </li>
  );
}

function Step01() {
  return <StepRow delay={0} n="01" icon="scissors" title="Remove the old upholstery"
    text="Old fabric, padding and fasteners come off first, so the frame underneath can be seen clearly and nothing hidden is missed."
    checks={["Fabric & padding removed", "Fasteners taken out cleanly", "Sound original parts kept"]} />;
}
function Step02() {
  return <StepRow delay={0.05} n="02" icon="clamp" title="Inspect & tighten the frame"
    text="Every joint is checked for movement. Loose joints are glued and clamped, and any damage is assessed before the rebuild begins."
    checks={["Joints checked for movement", "Loose joints glued & clamped", "Damage assessed first"]} />;
}
function Step03() {
  return <StepRow delay={0.1} n="03" icon="weave" title="Replace or repair webbing"
    text="The webbing that carries the seat is assessed; worn straps are replaced and re-tensioned so the support base is firm again."
    checks={["Old webbing assessed", "New webbing where needed", "Tensioned for firm support"]} />;
}
function Step04() {
  return <StepRow delay={0.15} n="04" icon="coil" title="Inspect & work on springs"
    text="Springs are checked for fatigue and noise, then re-tied, repaired or replaced as needed so support is even and quiet."
    checks={["Springs checked for fatigue", "Re-tied or replaced as needed", "Even, quiet support"]} />;
}
function Step05() {
  return <StepRow delay={0.2} n="05" icon="cushion" title="Prepare or replace cushions"
    text="Cushion fills are renewed in foam, down or down-and-feather and cut back to the original shape; covers are refitted or renewed."
    checks={["Foam, down or feather options", "Cut to the original shape", "Covers refitted or renewed"]} />;
}
function Step06() {
  return <StepRow delay={0.25} n="06" icon="wood" title="Clean & prepare wooden parts"
    text="Where the piece needs it, exposed wood is cleaned and prepared so the finished upholstery sits against a sound, tidy frame."
    checks={["Cleaned when necessary", "Prepared for finishing", "Only done when needed"]} />;
}
function Step07() {
  return <StepRow delay={0.3} n="07" icon="needle" title="Apply the new fabric"
    text="Your chosen fabric is fitted, stitched and finished by hand — patterns matched where relevant, edges and trim tidied."
    checks={["Fabric fitted by hand", "Patterns matched where relevant", "Edges, seams & trim finished"]} />;
}
function Step08() {
  return <StepRow delay={0.35} n="08" icon="badge" title="Final inspection & handover"
    text="Fit and finish are checked one last time, then the piece is prepared for collection or delivery back to you."
    checks={["Fit & finish checked", "Piece prepared for handover", "Ready for collection or delivery"]} />;
}

function ProcessSteps() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} id="process" className="hw-section">
      <div className="hw-inner hw-process-in">
        <aside className={`hw-process-side ${v ? "hw-reveal" : ""}`}>
          <p className="hw-eyebrow">The order matters</p>
          <h2 className="hw-h2">Eight Steps, One Standard</h2>
          <p className="hw-body">
            Nothing is skipped and nothing is covered up. Each stage is completed and
            checked before the next begins, so the finished piece is solid underneath
            as well as beautiful on top.
          </p>
          <TurnaroundNote />
          <div className="hw-cta-row">
            <Link href="/free-estimate" className="hw-btn-p">Start with an estimate <Icon name="arrow" className="w-4 h-4" /></Link>
          </div>
        </aside>
        <ol className="hw-timeline">
          <Step01 /><Step02 /><Step03 /><Step04 /><Step05 /><Step06 /><Step07 /><Step08 />
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------ fabric selection ------------------------------ */

function FabricSelection() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} id="fabric" className="hw-section hw-section--alt">
      <div className="hw-inner hw-fabric-in">
        <div className={`hw-fabric-copy ${v ? "hw-reveal" : ""}`}>
          <p className="hw-eyebrow">Before step 07</p>
          <h2 className="hw-h2">Choosing the Right Fabric</h2>
          <p className="hw-body">
            Bring a swatch, a photo, or just an idea. We match fabric to the piece's
            style and to how the room is used — and we sell fabric for DIY projects too,
            if you would rather do the work yourself.
          </p>
          <div className="hw-style-grid">
            {STYLE_GUIDE.map((s, i) => (
              <div key={s.style} className={`hw-style-card ${v ? "hw-reveal" : ""}`} style={{ animationDelay: `${0.1 + i * 0.06}s` }}>
                <span className="hw-style-name">{s.style}</span>
                <span aria-hidden className="hw-style-arrow"><Icon name="arrow" className="w-3.5 h-3.5" /></span>
                <span className="hw-style-fabric">{s.fabric}</span>
              </div>
            ))}
          </div>
          <div className="hw-brands">
            {BRANDS.map((b) => <span key={b} className="hw-brand">{b}</span>)}
          </div>
          <div className="hw-cta-row">
            <Link href="/fabrics" className="hw-btn-p">Browse fabrics &amp; finder <Icon name="arrow" className="w-4 h-4" /></Link>
          </div>
        </div>
        <div className={`hw-fabric-visual ${v ? "hw-reveal" : ""}`} style={{ animationDelay: "0.15s" }}>
          <div className="hw-swatch-stack">
            <span className="hw-sw hw-sw-1" /><span className="hw-sw hw-sw-2" /><span className="hw-sw hw-sw-3" />
            <span className="hw-sw hw-sw-4" /><span className="hw-sw hw-sw-5" /><span className="hw-sw hw-sw-6" />
          </div>
          <p className="hw-swatch-cap"><Icon name="swatch" className="w-4 h-4" /> Swatch library in the workshop</p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ pickup & delivery ------------------------------ */

function PickupDelivery() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} id="pickup" className="hw-section">
      <div className="hw-inner hw-pickup-in">
        <div className={`hw-pickup-visual ${v ? "hw-reveal" : ""}`}>
          <div className="hw-route-card">
            <svg viewBox="0 0 320 180" className="hw-route-svg" role="img" aria-label="Diagram: your home connected to the Whitman workshop by a dashed route">
              <path d="M40 130 C 110 40, 210 40, 280 120" fill="none" stroke="#B98A3E" strokeWidth="2" strokeDasharray="6 7" strokeLinecap="round" />
              <circle cx="40" cy="130" r="7" fill="#7A1F2B" stroke="#D8B36A" strokeWidth="2" />
              <circle cx="280" cy="120" r="7" fill="#6B4A32" stroke="#D8B36A" strokeWidth="2" />
            </svg>
            <div className="hw-route-ends">
              <span className="hw-route-end"><Icon name="home" className="w-4 h-4" /> Your home</span>
              <span className="hw-route-end"><Icon name="pin" className="w-4 h-4" /> 573 Washington St, Whitman</span>
            </div>
            <div className="hw-route-badge"><Icon name="truck" className="w-5 h-5" /> Pick-up &amp; delivery</div>
          </div>
        </div>
        <div className={`hw-pickup-copy ${v ? "hw-reveal" : ""}`} style={{ animationDelay: "0.12s" }}>
          <p className="hw-eyebrow">We can come to you</p>
          <h2 className="hw-h2">Pick-up &amp; Delivery</h2>
          <p className="hw-body">
            Larger pieces do not have to travel in your car. We can collect your
            furniture, bring it to the workshop, and return it once the restoration is
            complete and inspected.
          </p>
          <ul className="hw-pickup-list">
            <li><span className="hw-check"><Icon name="check" className="w-3.5 h-3.5" /></span> Collection from your home arranged with you</li>
            <li><span className="hw-check"><Icon name="check" className="w-3.5 h-3.5" /></span> Careful handling in and out of the workshop</li>
            <li><span className="hw-check"><Icon name="check" className="w-3.5 h-3.5" /></span> Return delivery after final inspection</li>
          </ul>
          <DistanceNote />
          <TurnaroundNote />
          <div className="hw-cta-row">
            <Link href="/free-estimate" className="hw-btn-p">Arrange pick-up in your estimate <Icon name="arrow" className="w-4 h-4" /></Link>
            <a href={BUSINESS.phoneHref} className="hw-btn-g"><Icon name="phone" className="w-4 h-4" /> {BUSINESS.phone}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ final CTA ------------------------------ */

function FinalCTA() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="hw-final">
      <img className="hw-final-bg" src={IMG.cta} alt="" aria-hidden loading="lazy" decoding="async" />
      <div aria-hidden className="hw-final-overlay" />
      <div className={`hw-inner hw-final-in ${v ? "hw-reveal" : ""}`}>
        <p className="hw-eyebrow hw-eyebrow--light">Ready to start?</p>
        <h2 className="hw-h2 hw-h2--light">Your Piece Could Be Next on the Bench</h2>
        <p className="hw-final-sub">
          Send a few photos and tell us what you have in mind — the shop replies with a
          free, no-obligation estimate and confirms timing and any pick-up cost.
        </p>
        <div className="hw-cta-row hw-cta-row--center">
          <Link href="/free-estimate" className="hw-btn-light">Get a Free Estimate <Icon name="arrow" className="w-4 h-4" /></Link>
          <a href={BUSINESS.phoneHref} className="hw-btn-ghost"><Icon name="phone" className="w-4 h-4" /> {BUSINESS.phone}</a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ composed page ------------------------------ */

export default function HowItWorksPage() {
  return (
    <>
      <style href="hw-how-css" precedence="medium">{CSS}</style>
      <link rel="stylesheet" precedence="default" href={FONT_URL} />
      <ProcessHero />
      <SectionNav />
      <ProcessSteps />
      <FabricSelection />
      <PickupDelivery />
      <FinalCTA />
    </>
  );
}

/* ------------------------------ styles ------------------------------ */

const CSS = `
:root{
  --hw-burgundy:#7A1F2B; --hw-burgundy-deep:#5E1620; --hw-walnut:#6B4A32;
  --hw-brass:#B98A3E; --hw-brass-soft:#D8B36A; --hw-linen:#FAF6EF; --hw-deep:#1D1714;
  --hw-bg:#241C18;
  --hw-serif:"Playfair Display",Georgia,"Times New Roman",serif;
  --hw-sans:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
}
.hw-inner{max-width:1200px;margin:0 auto;padding:0 20px;position:relative;z-index:2}
@media(min-width:640px){.hw-inner{padding:0 28px}}
@media(min-width:1024px){.hw-inner{padding:0 40px}}

.hw-hero,.hw-section,.hw-final{
  position:relative;overflow:hidden;color:var(--hw-linen);font-family:var(--hw-sans);
  background-color:var(--hw-bg);
  background-image:
    radial-gradient(ellipse 90% 70% at 70% 18%, rgba(185,138,62,.06), transparent 60%),
    radial-gradient(ellipse 70% 60% at 12% 88%, rgba(122,31,43,.12), transparent 65%),
    repeating-linear-gradient(45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    repeating-linear-gradient(-45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    radial-gradient(circle at 48px 48px, rgba(0,0,0,.5) 0 3px, rgba(255,255,255,.04) 4px, transparent 6px);
  background-size:auto,auto,auto,auto,96px 96px;
}
.hw-section{padding:72px 0;scroll-margin-top:130px}
@media(min-width:768px){.hw-section{padding:96px 0}}
.hw-section--alt{background-color:#201814}
.hw-section + .hw-section{border-top:1px solid rgba(185,138,62,.14)}

.hw-glow{position:absolute;border-radius:50%;filter:blur(120px);pointer-events:none;z-index:0}
.hw-glow--brass{top:-140px;right:-10%;width:440px;height:440px;background:rgba(185,138,62,.09)}
.hw-glow--wine{bottom:-22%;left:-8%;width:400px;height:400px;background:rgba(122,31,43,.16)}

.hw-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 14px;font-size:12px;font-weight:600;
  letter-spacing:.26em;text-transform:uppercase;color:var(--hw-brass)}
.hw-eyebrow--light{color:rgba(250,246,239,.75);justify-content:center}
.hw-stitch{height:1px;width:44px;flex:none;
  background-image:repeating-linear-gradient(90deg,var(--hw-brass) 0 5px,transparent 5px 10px)}
.hw-h1{margin:0;font-family:var(--hw-serif);font-weight:500;line-height:1.05;
  font-size:clamp(2.4rem,5.4vw,4.2rem);color:var(--hw-linen)}
.hw-h1 em{display:block;font-style:italic;color:var(--hw-brass-soft)}
.hw-h2{margin:0 0 14px;font-family:var(--hw-serif);font-weight:500;line-height:1.12;
  font-size:clamp(1.7rem,3.4vw,2.5rem);color:var(--hw-linen)}
.hw-h2--light{color:var(--hw-linen)}
.hw-body{margin:0;font-size:15px;line-height:1.7;color:rgba(250,246,239,.72)}

.hw-cta-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.hw-cta-row--center{justify-content:center}
.hw-btn-p,.hw-btn-g,.hw-btn-light,.hw-btn-ghost{display:inline-flex;align-items:center;gap:8px;
  justify-content:center;min-height:48px;padding:0 22px;border-radius:10px;font-size:15px;
  font-weight:600;text-decoration:none;transition:transform .25s,box-shadow .25s,filter .25s,background .25s,border-color .25s}
.hw-btn-p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--hw-linen);
  box-shadow:0 10px 26px -12px rgba(122,31,43,.9)}
.hw-btn-p:hover{transform:translateY(-2px);filter:brightness(1.12);box-shadow:0 16px 34px -12px rgba(122,31,43,1)}
.hw-btn-g{border:1px solid rgba(185,138,62,.55);color:var(--hw-linen)}
.hw-btn-g:hover{background:rgba(185,138,62,.12);border-color:var(--hw-brass);transform:translateY(-2px)}
.hw-btn-light{background:var(--hw-linen);color:var(--hw-burgundy);box-shadow:0 10px 26px -12px rgba(0,0,0,.5)}
.hw-btn-light:hover{transform:translateY(-2px);filter:brightness(1.05)}
.hw-btn-ghost{border:1px solid rgba(250,246,239,.4);color:var(--hw-linen)}
.hw-btn-ghost:hover{background:rgba(250,246,239,.1);border-color:var(--hw-linen);transform:translateY(-2px)}
.hw-btn-p:active,.hw-btn-g:active,.hw-btn-light:active,.hw-btn-ghost:active{transform:translateY(0)}

.hw-reveal{opacity:0;transform:translateY(26px);animation:hw-fade-up .8s cubic-bezier(.22,.61,.36,1) forwards}
@keyframes hw-fade-up{to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.hw-reveal{animation:none;opacity:1;transform:none}}

/* hero */
.hw-hero{padding:72px 0 84px}
@media(min-width:1024px){.hw-hero{padding:96px 0 104px}}
.hw-hero-in{display:grid;gap:56px;align-items:center;grid-template-columns:1fr}
@media(min-width:1024px){.hw-hero-in{grid-template-columns:1.05fr .95fr;gap:64px}}
.hw-hero-sub{margin:22px 0 0;max-width:52ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.75)}
.hw-hero-trust{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin:30px 0 0;
  font-size:13px;letter-spacing:.14em;color:rgba(250,246,239,.8)}
.hw-diamond{color:var(--hw-brass);font-size:12px}
.hw-hero-visual{position:relative;max-width:480px;margin:0 auto;width:100%}
.hw-ring{position:absolute;inset:-16px;border:1px solid rgba(185,138,62,.45);
  border-radius:999px 999px 26px 26px;pointer-events:none}
.hw-arch{position:relative;aspect-ratio:4/5;overflow:hidden;border-radius:999px 999px 22px 22px;
  box-shadow:0 30px 60px -20px rgba(0,0,0,.75),inset 0 0 0 1px rgba(185,138,62,.3)}
.hw-arch img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  transition:transform 1.4s cubic-bezier(.22,.61,.36,1)}
.hw-arch:hover img{transform:scale(1.04)}
.hw-arch-shade{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(to top,rgba(29,23,20,.7),transparent 45%,rgba(29,23,20,.2))}
.hw-sample{position:absolute;left:14px;bottom:12px;font-size:12px;letter-spacing:.03em;
  color:rgba(250,246,239,.8);background:rgba(29,23,20,.78);padding:4px 9px;border-radius:5px}
.hw-years{position:absolute;top:-18px;right:0;z-index:5;display:flex;align-items:center;gap:10px;
  padding:12px 16px;border-radius:12px;color:var(--hw-brass-soft);
  background:rgba(29,23,20,.85);border:1px solid rgba(185,138,62,.4);backdrop-filter:blur(8px);
  box-shadow:0 18px 34px -14px rgba(0,0,0,.7)}
@media(min-width:1024px){.hw-years{right:-24px}}
.hw-years span{font-size:13px;font-weight:600;line-height:1.2;color:var(--hw-linen)}

/* sticky nav */
.hw-jump{position:sticky;top:64px;z-index:30;background:rgba(29,23,20,.92);backdrop-filter:blur(10px);
  border-top:1px solid rgba(185,138,62,.2);border-bottom:1px solid rgba(185,138,62,.2)}
.hw-jump-in{display:flex;align-items:center;gap:16px;padding-top:10px;padding-bottom:10px}
.hw-jump-list{display:flex;gap:6px;overflow-x:auto;flex:1;scrollbar-width:thin;
  scrollbar-color:var(--hw-walnut) transparent;padding:2px}
.hw-jump-list::-webkit-scrollbar{height:6px}
.hw-jump-list::-webkit-scrollbar-thumb{background:var(--hw-walnut);border-radius:6px}
.hw-jump-link{display:inline-flex;align-items:center;white-space:nowrap;min-height:44px;
  padding:0 16px;border-radius:999px;font-size:13px;font-weight:600;text-decoration:none;
  color:rgba(250,246,239,.7);border:1px solid transparent;transition:color .2s,background .2s,border-color .2s}
.hw-jump-link:hover{color:var(--hw-linen);background:rgba(185,138,62,.1)}
.hw-jump-active{color:var(--hw-brass-soft);background:rgba(185,138,62,.14);border-color:rgba(185,138,62,.45)}
.hw-jump-cta{display:none;min-height:44px;padding:0 18px;font-size:14px}
@media(min-width:1024px){.hw-jump-cta{display:inline-flex}}

/* process timeline */
.hw-process-in{display:grid;gap:48px;grid-template-columns:1fr;align-items:start}
@media(min-width:1024px){.hw-process-in{grid-template-columns:.85fr 1.15fr;gap:64px}
  .hw-process-side{position:sticky;top:140px}}
.hw-timeline{list-style:none;margin:0;padding:0;position:relative}
.hw-timeline::before{content:"";position:absolute;left:19px;top:8px;bottom:8px;width:2px;
  background:linear-gradient(to bottom,rgba(185,138,62,.5),rgba(185,138,62,.12))}
.hw-step{position:relative;padding:0 0 22px 56px}
.hw-step:last-child{padding-bottom:0}
.hw-step-node{position:absolute;left:0;top:2px;width:40px;height:40px;border-radius:50%;
  background:var(--hw-deep);border:1px solid rgba(185,138,62,.55);color:var(--hw-brass-soft);
  display:flex;align-items:center;justify-content:center;z-index:2;
  box-shadow:0 0 0 6px var(--hw-bg)}
.hw-step-card{padding:20px 22px;border-radius:14px;background:rgba(29,23,20,.6);
  border:1px solid rgba(185,138,62,.2);backdrop-filter:blur(8px);
  transition:transform .3s,border-color .3s,box-shadow .3s}
.hw-step-card:hover{transform:translateY(-4px);border-color:rgba(185,138,62,.5);
  box-shadow:0 20px 40px -16px rgba(0,0,0,.6)}
.hw-step-head{display:flex;align-items:baseline;gap:12px;margin-bottom:8px}
.hw-step-num{font-family:var(--hw-serif);font-size:15px;color:var(--hw-brass);letter-spacing:.1em}
.hw-step-title{margin:0;font-family:var(--hw-serif);font-size:19px;font-weight:500;color:var(--hw-linen)}
.hw-step-text{margin:0;font-size:14px;line-height:1.65;color:rgba(250,246,239,.7)}
.hw-step-checks{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:8px;grid-template-columns:1fr}
@media(min-width:640px){.hw-step-checks{grid-template-columns:repeat(3,1fr)}}
.hw-step-checks li{display:flex;align-items:flex-start;gap:8px;font-size:13px;line-height:1.45;
  color:rgba(250,246,239,.78)}
.hw-check{flex:none;width:20px;height:20px;margin-top:1px;border-radius:50%;
  background:rgba(122,31,43,.55);border:1px solid rgba(185,138,62,.4);color:var(--hw-brass-soft);
  display:flex;align-items:center;justify-content:center}

/* notes */
.hw-note{display:flex;align-items:flex-start;gap:10px;margin:20px 0 0;padding:12px 14px;
  border-radius:10px;font-size:13px;line-height:1.55;color:rgba(250,246,239,.7);
  background:rgba(185,138,62,.07);border:1px dashed rgba(185,138,62,.4)}
.hw-note-icon{flex:none;width:26px;height:26px;border-radius:8px;background:rgba(185,138,62,.15);
  border:1px solid rgba(185,138,62,.35);color:var(--hw-brass-soft);
  display:flex;align-items:center;justify-content:center}

/* fabric */
.hw-fabric-in{display:grid;gap:48px;align-items:center;grid-template-columns:1fr}
@media(min-width:1024px){.hw-fabric-in{grid-template-columns:1.1fr .9fr;gap:64px}}
.hw-style-grid{display:grid;gap:10px;margin-top:24px;grid-template-columns:1fr}
@media(min-width:640px){.hw-style-grid{grid-template-columns:repeat(2,1fr)}}
.hw-style-card{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:10px;
  background:rgba(29,23,20,.55);border:1px solid rgba(185,138,62,.2);
  transition:border-color .25s,transform .25s}
.hw-style-card:hover{border-color:rgba(185,138,62,.5);transform:translateY(-2px)}
.hw-style-name{flex:1;font-size:13px;color:rgba(250,246,239,.75)}
.hw-style-arrow{color:rgba(185,138,62,.7);flex:none}
.hw-style-fabric{font-family:var(--hw-serif);font-size:15px;color:var(--hw-brass-soft)}
.hw-brands{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}
.hw-brand{padding:6px 14px;border-radius:999px;background:rgba(185,138,62,.08);
  border:1px solid rgba(185,138,62,.25);font-size:13px;color:var(--hw-linen);
  transition:background .2s,border-color .2s,color .2s}
.hw-brand:hover{background:rgba(185,138,62,.18);border-color:var(--hw-brass);color:var(--hw-brass-soft)}
.hw-fabric-visual{position:relative}
.hw-swatch-stack{position:relative;aspect-ratio:1/1;max-width:340px;margin:0 auto}
.hw-sw{position:absolute;border-radius:14px;box-shadow:0 16px 32px -12px rgba(0,0,0,.6);
  border:1px solid rgba(250,246,239,.1);transition:transform .4s cubic-bezier(.22,.61,.36,1)}
.hw-swatch-stack:hover .hw-sw{transform:translateY(-6px) rotate(0deg) !important}
.hw-sw-1{inset:0 30% 30% 0;background:linear-gradient(135deg,#8A2433,#5E1620);transform:rotate(-6deg)}
.hw-sw-2{inset:0 0 40% 30%;background:repeating-linear-gradient(45deg,#6B4A32 0 5px,#57392A 5px 10px);transform:rotate(-3deg)}
.hw-sw-3{inset:30% 0 0 30%;background:repeating-linear-gradient(0deg,#B98A3E 0 3px,#9C722C 3px 6px);transform:rotate(2deg)}
.hw-sw-4{inset:30% 30% 0 0;background:repeating-linear-gradient(90deg,#FAF6EF 0 2px,#ECE2CF 2px 4px);transform:rotate(5deg)}
.hw-sw-5{inset:40% 10% 10% 40%;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.2),transparent 45%),linear-gradient(135deg,#4A6B7A,#2C4048);transform:rotate(-4deg)}
.hw-sw-6{inset:10% 40% 40% 10%;background:repeating-linear-gradient(0deg,#8B6F47 0 4px,#6B5234 4px 8px);transform:rotate(4deg)}
.hw-swatch-cap{display:flex;align-items:center;justify-content:center;gap:8px;margin:18px 0 0;
  font-size:13px;color:rgba(250,246,239,.6)}

/* pickup */
.hw-pickup-in{display:grid;gap:48px;align-items:center;grid-template-columns:1fr}
@media(min-width:1024px){.hw-pickup-in{grid-template-columns:.9fr 1.1fr;gap:64px}}
.hw-route-card{position:relative;padding:28px 24px 22px;border-radius:18px;
  background:rgba(29,23,20,.6);border:1px solid rgba(185,138,62,.25);backdrop-filter:blur(8px);
  box-shadow:0 26px 52px -18px rgba(0,0,0,.7)}
.hw-route-svg{width:100%;height:auto;display:block}
.hw-route-ends{display:flex;justify-content:space-between;gap:12px;margin-top:8px;flex-wrap:wrap}
.hw-route-end{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:rgba(250,246,239,.8)}
.hw-route-badge{position:absolute;top:-16px;left:24px;display:inline-flex;align-items:center;gap:8px;
  padding:8px 14px;border-radius:999px;font-size:13px;font-weight:600;color:var(--hw-linen);
  background:linear-gradient(160deg,#8A2433,#5E1620);border:1px solid rgba(185,138,62,.4);
  box-shadow:0 12px 26px -12px rgba(122,31,43,.9)}
.hw-pickup-list{list-style:none;margin:20px 0 0;padding:0;display:grid;gap:10px}
.hw-pickup-list li{display:flex;align-items:flex-start;gap:10px;font-size:14px;line-height:1.5;
  color:rgba(250,246,239,.8)}

/* final */
.hw-final{padding:96px 0}
@media(min-width:768px){.hw-final{padding:120px 0}}
.hw-final-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.hw-final-overlay{position:absolute;inset:0;z-index:1;
  background:linear-gradient(135deg,rgba(29,23,20,.93) 0%,rgba(122,31,43,.78) 50%,rgba(29,23,20,.93) 100%)}
.hw-final-in{max-width:760px;margin:0 auto;text-align:center}
.hw-final-sub{margin:16px auto 0;max-width:56ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.8)}

.hw-inner a:focus-visible,.hw-jump a:focus-visible{outline:2px solid var(--hw-brass);outline-offset:2px}
`;