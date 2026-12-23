"use client";

/**
 * Randolph's Upholstery & Interiors — Our Story page.
 * Hero, four-point timeline (1973 / 1981 / 1996 / Today) where each card
 * carries a dashed photo placeholder for the client to replace, Randy's
 * early training, a Randy & Elaine introduction with a photo placeholder
 * and [Confirm with client] role notes, and a final CTA. Dark tufted
 * theme, SVG icons only, no invented facts.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

declare module "react" {
  interface StyleHTMLAttributes<T> { href?: string; precedence?: string }
  interface LinkHTMLAttributes<T> { precedence?: string }
}

/* ------------------------------ data ------------------------------ */

const TIMELINE = [
  {
    year: "1973",
    title: "Randolph, Massachusetts",
    body: "Randy Randolph opened his own upholstery shop in Randolph, Massachusetts — the start of a family business built on hand work and honest craft.",
    placeholder: "[Photo of the 1973 shop – ask client]",
  },
  {
    year: "1981",
    title: "Reisterstown, Maryland",
    body: "The business moved to Reisterstown, Maryland, where it continued to grow while keeping the same workshop standards.",
    placeholder: "[Photo from the Maryland years – ask client]",
  },
  {
    year: "1996",
    title: "Back to Massachusetts",
    body: "Randy returned to Massachusetts, bringing decades of experience with him and re-establishing the business closer to home.",
    placeholder: "[Photo of the return to Massachusetts – ask client]",
  },
  {
    year: "Today",
    title: "Whitman, Massachusetts",
    body: "Randolph's Upholstery & Interiors operates out of Whitman, Massachusetts — a family workshop serving homes and businesses across the region.",
    placeholder: "[Photo of the Whitman workshop – ask client]",
  },
];

const IMG_CTA = "images/Home/img-cta.webp";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap";

/* ------------------------------ icons ------------------------------ */

function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const c = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
  switch (name) {
    case "arrow": return (<svg className={className} {...c}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
    case "phone": return (<svg className={className} {...c}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" /></svg>);
    case "spark": return (<svg className={className} {...c}><path d="M12 3v4" /><path d="M12 17v4" /><path d="M3 12h4" /><path d="M17 12h4" /><path d="m5.6 5.6 2.8 2.8" /><path d="m15.6 15.6 2.8 2.8" /><path d="m5.6 18.4 2.8-2.8" /><path d="m15.6 8.4 2.8-2.8" /></svg>);
    case "pin": return (<svg className={className} {...c}><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>);
    case "camera": return (<svg className={className} {...c}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2Z" /><circle cx="12" cy="13" r="4" /></svg>);
    case "check": return (<svg className={className} {...c}><path d="m5 12 5 5L20 7" /></svg>);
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

/* ------------------------------ hero ------------------------------ */

function StoryHero() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="os-hero">
      <div aria-hidden className="os-glow os-glow--brass" />
      <div aria-hidden className="os-glow os-glow--wine" />
      <div className="os-inner os-hero-in">
        <div className={`os-hero-copy ${v ? "os-reveal" : ""}`}>
          <p className="os-eyebrow"><span aria-hidden className="os-stitch" /> Our Story · Est. 1973 <span aria-hidden className="os-stitch" /></p>
          <h1 className="os-h1">A Family Workshop, <em>Five Decades in the Making</em></h1>
          <p className="os-hero-sub">
            From a five-year apprenticeship at Dorchester High School to a family-run
            shop in Whitman — this is how Randolph&apos;s Upholstery &amp; Interiors came
            to be.
          </p>
          <div className="os-cta-row">
            <Link href="/free-estimate" className="os-btn-p">Get a Free Estimate <Icon name="arrow" className="w-4 h-4" /></Link>
            <a href="tel:+17814473111" className="os-btn-g"><Icon name="phone" className="w-4 h-4" /> 781-447-3111</a>
          </div>
        </div>
        <div className={`os-hero-visual ${v ? "os-reveal" : ""}`} style={{ animationDelay: "0.2s" }}>
          <div className="os-photo-placeholder">
            <Icon name="camera" className="w-8 h-8" />
            <span>[Photo of Randy and Elaine – ask client]</span>
          </div>
          <div className="os-years"><Icon name="spark" className="w-5 h-5" /><span>Since<br />1973</span></div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ timeline ------------------------------ */

function TimelineSection() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="os-section">
      <div className="os-inner">
        <div className={`os-head ${v ? "os-reveal" : ""}`}>
          <p className="os-eyebrow">The Journey</p>
          <h2 className="os-h2">Four Chapters, One Workshop</h2>
          <p className="os-sub">The business has moved, but the craft has stayed the same — hand-built, carefully finished, and made to last.</p>
        </div>
        <ol className="os-timeline">
          {TIMELINE.map((t, i) => (
            <li key={t.year} className={`os-timeline-item ${v ? "os-reveal" : ""}`} style={{ animationDelay: `${i * 0.12}s` }}>
              <div className="os-timeline-node">
                <span className="os-timeline-year">{t.year}</span>
              </div>
              <div className="os-timeline-card">
                <div className="os-timeline-ph">
                  <Icon name="camera" className="w-8 h-8" />
                  <span className="os-timeline-ph-text">{t.placeholder}</span>
                </div>
                <h3 className="os-timeline-title">{t.title}</h3>
                <p className="os-timeline-text">{t.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------ background ------------------------------ */

function BackgroundSection() {
  const [ref, v] = useReveal<HTMLElement>();
  const points = [
    { title: "Five-year program", text: "Randy completed a five-year upholstery program at Dorchester High School — a thorough, hands-on foundation in the trade." },
    { title: "Boston's North End", text: "After training, he worked in shops in Boston's North End, learning the pace and standards of a busy urban workshop." },
    { title: "The South Shore", text: "Further experience on the South Shore rounded out his craft before he opened his own business." },
    { title: "Ready to lead", text: "By the time he opened in 1973, he had already spent years mastering the work under other upholsterers." },
  ];
  return (
    <section ref={ref} className="os-section os-section--alt">
      <div className="os-inner os-bg-in">
        <div className={`os-bg-copy ${v ? "os-reveal" : ""}`}>
          <p className="os-eyebrow">Before the shop</p>
          <h2 className="os-h2">Training &amp; Early Experience</h2>
          <p className="os-sub">Randy did not open a shop on day one. He trained, worked, and learned the craft for years before the first sign went up.</p>
        </div>
        <ul className="os-bg-list">
          {points.map((p, i) => (
            <li key={p.title} className={`os-bg-item ${v ? "os-reveal" : ""}`} style={{ animationDelay: `${0.1 + i * 0.08}s` }}>
              <span className="os-bg-icon"><Icon name="check" className="w-4 h-4" /></span>
              <div>
                <h3 className="os-bg-title">{p.title}</h3>
                <p className="os-bg-text">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------ Randy & Elaine ------------------------------ */

function PeopleSection() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="os-section">
      <div className="os-inner os-people-in">
        <div className={`os-people-photo ${v ? "os-reveal" : ""}`}>
          <div className="os-photo-placeholder os-photo-placeholder--large">
            <Icon name="camera" className="w-10 h-10" />
            <span>[Photo of Randy and Elaine – ask client]</span>
          </div>
        </div>
        <div className={`os-people-copy ${v ? "os-reveal" : ""}`} style={{ animationDelay: "0.12s" }}>
          <p className="os-eyebrow">The people behind the work</p>
          <h2 className="os-h2">Randy &amp; Elaine Randolph</h2>
          <p className="os-sub">Randolph&apos;s Upholstery &amp; Interiors is a family business. Randy brings more than five decades of upholstery experience; Elaine is part of the workshop team.</p>
          <dl className="os-roles">
            <div>
              <dt>Randy Randolph</dt>
              <dd>Master upholsterer and founder. Current role: [Confirm with client]</dd>
            </div>
            <div>
              <dt>Elaine Randolph</dt>
              <dd>Current role: [Confirm with client]</dd>
            </div>
          </dl>
          <p className="os-roles-note">Individual business roles are to be confirmed with the client.</p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ final CTA ------------------------------ */

function FinalCTA() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="os-final">
      <img className="os-final-bg" src={IMG_CTA} alt="" aria-hidden loading="lazy" decoding="async" />
      <div aria-hidden className="os-final-overlay" />
      <div aria-hidden className="os-final-grain" />
      <div className={`os-inner os-final-in ${v ? "os-reveal" : ""}`}>
        <p className="os-eyebrow os-eyebrow--center os-eyebrow--light"><Icon name="spark" className="w-4 h-4" /> Your piece next?</p>
        <h2 className="os-h2 os-h2--light">A Story That Could Continue With Your Furniture</h2>
        <p className="os-final-sub">Send a few photos and tell us what you love about the piece — we will reply with a free, no-obligation estimate.</p>
        <div className="os-cta-row os-cta-row--center">
          <Link href="/free-estimate" className="os-btn-light">Get a Free Estimate <Icon name="arrow" className="w-4 h-4" /></Link>
          <a href="tel:+17814473111" className="os-btn-ghost"><Icon name="phone" className="w-4 h-4" /> 781-447-3111</a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ composed page ------------------------------ */

export default function OurStoryPage() {
  return (
    <>
      <style href="os-story-css" precedence="medium">{CSS}</style>
      <link rel="stylesheet" precedence="default" href={FONT_URL} />
      <StoryHero />
      <TimelineSection />
      <BackgroundSection />
      <PeopleSection />
      <FinalCTA />
    </>
  );
}

/* ------------------------------ styles ------------------------------ */

const CSS = `
:root{
  --os-burgundy:#7A1F2B; --os-burgundy-deep:#5E1620; --os-walnut:#6B4A32;
  --os-brass:#B98A3E; --os-brass-soft:#D8B36A; --os-linen:#FAF6EF; --os-deep:#1D1714;
  --os-bg:#241C18;
  --os-serif:"Playfair Display",Georgia,"Times New Roman",serif;
  --os-sans:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
}
.os-inner{max-width:1200px;margin:0 auto;padding:0 20px;position:relative;z-index:2}
@media(min-width:640px){.os-inner{padding:0 28px}}
@media(min-width:1024px){.os-inner{padding:0 40px}}

.os-hero,.os-section,.os-final{
  position:relative;overflow:hidden;color:var(--os-linen);font-family:var(--os-sans);
  background-color:var(--os-bg);
  background-image:
    radial-gradient(ellipse 90% 70% at 70% 18%, rgba(185,138,62,.06), transparent 60%),
    radial-gradient(ellipse 70% 60% at 12% 88%, rgba(122,31,43,.12), transparent 65%),
    repeating-linear-gradient(45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    repeating-linear-gradient(-45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    radial-gradient(circle at 48px 48px, rgba(0,0,0,.5) 0 3px, rgba(255,255,255,.04) 4px, transparent 6px);
  background-size:auto,auto,auto,auto,96px 96px;
}
.os-section{padding:72px 0;scroll-margin-top:130px}
@media(min-width:768px){.os-section{padding:96px 0}}
.os-section--alt{background-color:#201814}
.os-section + .os-section{border-top:1px solid rgba(185,138,62,.14)}

.os-glow{position:absolute;border-radius:50%;filter:blur(120px);pointer-events:none;z-index:0}
.os-glow--brass{top:-140px;right:-10%;width:440px;height:440px;background:rgba(185,138,62,.09)}
.os-glow--wine{bottom:-22%;left:-8%;width:400px;height:400px;background:rgba(122,31,43,.16)}

.os-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 14px;font-size:12px;font-weight:600;
  letter-spacing:.26em;text-transform:uppercase;color:var(--os-brass)}
.os-eyebrow--center{justify-content:center}
.os-eyebrow--light{color:rgba(250,246,239,.8)}
.os-stitch{height:1px;width:44px;flex:none;
  background-image:repeating-linear-gradient(90deg,var(--os-brass) 0 5px,transparent 5px 10px)}
.os-h1{margin:0;font-family:var(--os-serif);font-weight:500;line-height:1.05;
  font-size:clamp(2.4rem,5.4vw,4.2rem);color:var(--os-linen)}
.os-h1 em{display:block;font-style:italic;color:var(--os-brass-soft)}
.os-h2{margin:0 0 14px;font-family:var(--os-serif);font-weight:500;line-height:1.12;
  font-size:clamp(1.7rem,3.4vw,2.5rem);color:var(--os-linen)}
.os-h2--light{color:var(--os-linen)}
.os-sub{margin:0 auto;max-width:64ch;font-size:15px;line-height:1.7;color:rgba(250,246,239,.72)}
.os-head{text-align:center;max-width:760px;margin:0 auto 48px}

.os-cta-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.os-cta-row--center{justify-content:center}
.os-btn-p,.os-btn-g,.os-btn-light,.os-btn-ghost{display:inline-flex;align-items:center;gap:8px;justify-content:center;
  min-height:48px;padding:0 22px;border-radius:10px;font-size:15px;font-weight:600;text-decoration:none;
  border:0;cursor:pointer;transition:transform .25s,box-shadow .25s,filter .25s,background .25s,border-color .25s}
.os-btn-p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--os-linen);
  box-shadow:0 10px 26px -12px rgba(122,31,43,.9)}
.os-btn-p:hover{transform:translateY(-2px);filter:brightness(1.12)}
.os-btn-g{border:1px solid rgba(185,138,62,.55);color:var(--os-linen);background:transparent}
.os-btn-g:hover{background:rgba(185,138,62,.12);border-color:var(--os-brass);transform:translateY(-2px)}
.os-btn-light{background:var(--os-linen);color:var(--os-burgundy);box-shadow:0 10px 26px -12px rgba(0,0,0,.5)}
.os-btn-light:hover{transform:translateY(-2px);filter:brightness(1.05)}
.os-btn-ghost{border:1px solid rgba(250,246,239,.4);color:var(--os-linen);background:transparent}
.os-btn-ghost:hover{background:rgba(250,246,239,.1);border-color:var(--os-linen);transform:translateY(-2px)}

.os-reveal{opacity:0;transform:translateY(26px);animation:os-fade-up .8s cubic-bezier(.22,.61,.36,1) forwards}
@keyframes os-fade-up{to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.os-reveal{animation:none;opacity:1;transform:none}}

/* photo placeholder (hero + people) */
.os-photo-placeholder{position:relative;aspect-ratio:4/3;border-radius:18px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;
  background:rgba(29,23,20,.7);border:2px dashed rgba(185,138,62,.5);color:var(--os-brass-soft);
  padding:24px;text-align:center}
.os-photo-placeholder--large{aspect-ratio:3/4}
.os-photo-placeholder span{font-size:14px;font-weight:500;color:rgba(250,246,239,.75);max-width:260px}

/* hero */
.os-hero{padding:72px 0 84px}
@media(min-width:1024px){.os-hero{padding:96px 0 104px}}
.os-hero-in{display:grid;gap:56px;align-items:center;grid-template-columns:1fr}
@media(min-width:1024px){.os-hero-in{grid-template-columns:1.05fr .95fr;gap:64px}}
.os-hero-sub{margin:22px 0 0;max-width:52ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.75)}
.os-hero-visual{position:relative;max-width:480px;margin:0 auto;width:100%}
.os-years{position:absolute;top:-18px;right:-8px;z-index:5;display:flex;align-items:center;gap:10px;
  padding:12px 16px;border-radius:12px;color:var(--os-brass-soft);
  background:rgba(29,23,20,.85);border:1px solid rgba(185,138,62,.4);backdrop-filter:blur(8px);
  box-shadow:0 18px 34px -14px rgba(0,0,0,.7)}
@media(min-width:1024px){.os-years{right:-24px}}
.os-years span{font-size:13px;font-weight:600;line-height:1.2;color:var(--os-linen)}

/* timeline */
.os-timeline{list-style:none;margin:0;padding:0;position:relative}
.os-timeline::before{content:"";position:absolute;left:23px;top:8px;bottom:8px;width:2px;
  background:linear-gradient(to bottom,rgba(185,138,62,.5),rgba(185,138,62,.12))}
@media(min-width:768px){.os-timeline::before{left:50%;transform:translateX(-50%)}}
.os-timeline-item{position:relative;padding:0 0 32px 64px}
.os-timeline-item:last-child{padding-bottom:0}
@media(min-width:768px){
  .os-timeline-item{width:50%;padding:0 40px 32px 0}
  .os-timeline-item:nth-child(even){margin-left:50%;padding:0 0 32px 40px}
  .os-timeline-item:nth-child(odd) .os-timeline-card{text-align:right}
}
.os-timeline-node{position:absolute;left:0;top:0;width:48px;height:48px;border-radius:50%;
  background:var(--os-deep);border:2px solid var(--os-brass);z-index:2;
  box-shadow:0 0 0 6px var(--os-bg);
  display:flex;align-items:center;justify-content:center}
@media(min-width:768px){.os-timeline-node{left:50%;transform:translateX(-50%)}}
.os-timeline-year{font-family:var(--os-serif);font-size:14px;font-weight:600;color:var(--os-brass-soft);letter-spacing:.05em}
.os-timeline-card{padding:16px 16px 20px;border-radius:16px;background:rgba(29,23,20,.6);
  border:1px solid rgba(185,138,62,.22);backdrop-filter:blur(8px);
  transition:transform .3s,border-color .3s,box-shadow .3s}
.os-timeline-card:hover{transform:translateY(-4px);border-color:rgba(185,138,62,.5);
  box-shadow:0 20px 40px -16px rgba(0,0,0,.6)}
.os-timeline-ph{aspect-ratio:16/10;border-radius:12px;margin-bottom:18px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;
  background:rgba(29,23,20,.7);border:2px dashed rgba(185,138,62,.5);color:var(--os-brass-soft);
  padding:20px;text-align:center}
.os-timeline-ph-text{font-size:14px;font-weight:500;color:rgba(250,246,239,.75);max-width:260px}
.os-timeline-title{margin:0 6px 8px;font-family:var(--os-serif);font-size:20px;font-weight:500;color:var(--os-brass-soft)}
.os-timeline-text{margin:0 6px;font-size:14px;line-height:1.65;color:rgba(250,246,239,.72)}

/* background */
.os-bg-in{display:grid;gap:48px;align-items:start;grid-template-columns:1fr}
@media(min-width:1024px){.os-bg-in{grid-template-columns:1fr 1fr;gap:64px}}
.os-bg-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px}
.os-bg-item{display:flex;gap:14px;align-items:flex-start;padding:18px 20px;border-radius:14px;
  background:rgba(29,23,20,.55);border:1px solid rgba(185,138,62,.2);backdrop-filter:blur(8px);
  transition:transform .3s,border-color .3s}
.os-bg-item:hover{transform:translateY(-3px);border-color:rgba(185,138,62,.5)}
.os-bg-icon{flex:none;width:36px;height:36px;border-radius:10px;background:rgba(122,31,43,.55);
  border:1px solid rgba(185,138,62,.4);color:var(--os-brass-soft);
  display:flex;align-items:center;justify-content:center}
.os-bg-title{margin:0 0 4px;font-family:var(--os-serif);font-size:17px;font-weight:500;color:var(--os-linen)}
.os-bg-text{margin:0;font-size:14px;line-height:1.6;color:rgba(250,246,239,.68)}

/* people */
.os-people-in{display:grid;gap:48px;align-items:center;grid-template-columns:1fr}
@media(min-width:1024px){.os-people-in{grid-template-columns:.9fr 1.1fr;gap:64px}}
.os-people-photo{max-width:380px;margin:0 auto;width:100%}
.os-roles{margin:24px 0 0;display:flex;flex-direction:column;gap:14px}
.os-roles div{padding:16px 18px;border-radius:12px;background:rgba(185,138,62,.06);
  border:1px solid rgba(185,138,62,.22)}
.os-roles dt{font-family:var(--os-serif);font-size:16px;font-weight:500;color:var(--os-brass-soft);margin:0 0 4px}
.os-roles dd{margin:0;font-size:14px;line-height:1.55;color:rgba(250,246,239,.72)}
.os-roles-note{margin:14px 0 0;font-size:12px;color:rgba(250,246,239,.5);font-style:italic}

/* final */
.os-final{position:relative;padding:96px 0}
@media(min-width:768px){.os-final{padding:120px 0}}
.os-final-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.os-final-overlay{position:absolute;inset:0;z-index:1;
  background:linear-gradient(135deg,rgba(29,23,20,.93) 0%,rgba(122,31,43,.78) 50%,rgba(29,23,20,.93) 100%)}
.os-final-grain{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:.08;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
.os-final-in{max-width:760px;margin:0 auto;text-align:center;position:relative;z-index:2}
.os-final-sub{margin:16px auto 0;max-width:56ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.85)}

.os-inner a:focus-visible,.os-inner button:focus-visible{outline:2px solid var(--os-brass);outline-offset:2px}
`;