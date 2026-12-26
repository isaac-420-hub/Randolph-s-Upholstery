"use client";

/**
 * Randolph's Upholstery & Interiors — Gallery page.
 * 8 before/after comparisons (img-before1..8 / img-after1..8) served
 * entirely from /public/images/gallery — no CDN fallback, no external
 * image URLs. Category filtering, accessible lightbox with focus restore,
 * shareable ?cat= URL.
 *
 * Slider geometry: base layer = BEFORE (visible left of the handle),
 * overlay layer = AFTER clipped with inset(0 0 0 pos%) so it shows only
 * RIGHT of the handle. This keeps card preview and lightbox consistent.
 */

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

declare module "react" {
  interface StyleHTMLAttributes<T> { href?: string; precedence?: string }
  interface LinkHTMLAttributes<T> { precedence?: string }
}

/* ------------------------------ data ------------------------------ */

type Category = "chairs" | "sofas" | "antiques" | "cushions" | "window";

const CATEGORIES: { value: Category | "all"; label: string }[] = [
  { value: "all", label: "All work" },
  { value: "chairs", label: "Chairs" },
  { value: "sofas", label: "Sofas" },
  { value: "antiques", label: "Antiques" },
  { value: "cushions", label: "Cushions" },
  { value: "window", label: "Window Treatments" },
];

type GalleryItem = {
  id: string; category: Category; title: string; note: string;
  before: string; after: string; beforeAlt: string; afterAlt: string;
};

// All images live under /public/images/gallery
const local = (n: number, suffix: "before" | "after") =>
  `/images/gallery/img-${suffix}${n}.webp`;

const GALLERY: GalleryItem[] = [
  {
    id: "wing-chair", category: "chairs",
    title: "Wing chair, re-covered",
    note: "Stripped frame to finished velvet-style cover.",
    before: local(1, "before"), after: local(1, "after"),
    beforeAlt: "Sample before photo: a plain wing chair awaiting upholstery",
    afterAlt: "Sample after photo: a fully upholstered wing chair",
  },
  {
    id: "sofa", category: "sofas",
    title: "Sofa, new fabric & cushions",
    note: "Worn cover replaced; seat and back refreshed.",
    before: local(2, "before"), after: local(2, "after"),
    beforeAlt: "Sample before photo: a tired sofa before reupholstery",
    afterAlt: "Sample after photo: a reupholstered sofa in deep green velvet",
  },
  {
    id: "antique", category: "antiques",
    title: "Antique piece, character kept",
    note: "Restored without losing the original period feel.",
    before: local(3, "before"), after: local(3, "after"),
    beforeAlt: "Sample before photo: an aged antique piece before restoration",
    afterAlt: "Sample after photo: restored antique seating in a period interior",
  },
  {
    id: "cushions", category: "cushions",
    title: "Cushions, refilled & reshaped",
    note: "Flat fills replaced so seats sit proud again.",
    before: local(4, "before"), after: local(4, "after"),
    beforeAlt: "Sample before photo: flat cushions before refill",
    afterAlt: "Sample after photo: plump refreshed cushions styled on a bed",
  },
  {
    id: "window", category: "window",
    title: "Window, dressed for the room",
    note: "Bare opening to a finished, light-controlled treatment.",
    before: local(5, "before"), after: local(5, "after"),
    beforeAlt: "Sample before photo: a bare bright window before treatment",
    afterAlt: "Sample after photo: a softly dressed window in a finished room",
  },
  {
    id: "accent-chair", category: "chairs",
    title: "Accent chair, second life",
    note: "A tired frame returned to everyday use.",
    before: local(6, "before"), after: local(6, "after"),
    beforeAlt: "Sample before photo: a worn accent chair in a styled interior",
    afterAlt: "Sample after photo: a restored leather armchair beside a brass lamp",
  },
  {
    id: "loveseat", category: "sofas",
    title: "Loveseat, classic profile restored",
    note: "Webbing, springs and padding all renewed before a new cover.",
    before: local(7, "before"), after: local(7, "after"),
    beforeAlt: "Sample before photo: a faded loveseat before reupholstery",
    afterAlt: "Sample after photo: a classic-profile loveseat in fresh fabric",
  },
  {
    id: "ottoman", category: "cushions",
    title: "Ottoman, firm & fresh",
    note: "New foam core and a fitted cover, built to take daily use.",
    before: local(8, "before"), after: local(8, "after"),
    beforeAlt: "Sample before photo: a tired ottoman before refurbishment",
    afterAlt: "Sample after photo: a firm, freshly-covered ottoman",
  },
];

// Final CTA background — also local, no fallback
const IMG_CTA = "/images/Home/img-cta.webp";

const SAMPLE_LABEL = "Sample photo – real before/after photos from client";

/* ------------------------------ icons ------------------------------ */

function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const c = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
  switch (name) {
    case "expand": return (<svg className={className} {...c}><path d="M9 3H3v6" /><path d="M15 3h6v6" /><path d="M9 21H3v-6" /><path d="M15 21h6v-6" /></svg>);
    case "x": return (<svg className={className} {...c}><path d="M6 6l12 12" /><path d="M18 6 6 18" /></svg>);
    case "arrow": return (<svg className={className} {...c}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
    case "grid": return (<svg className={className} {...c}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>);
    case "spark": return (<svg className={className} {...c}><path d="M12 3v4" /><path d="M12 17v4" /><path d="M3 12h4" /><path d="M17 12h4" /><path d="m5.6 5.6 2.8 2.8" /><path d="m15.6 15.6 2.8 2.8" /><path d="m5.6 18.4 2.8-2.8" /><path d="m15.6 8.4 2.8-2.8" /></svg>);
    case "phone": return (<svg className={className} {...c}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" /></svg>);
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

function useUrlCategory() {
  const [cat, setCat] = useState<string>("all");
  useEffect(() => {
    const read = () => setCat(new URLSearchParams(window.location.search).get("cat") ?? "all");
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  const apply = (next: string) => {
    setCat(next);
    const p = new URLSearchParams(window.location.search);
    if (next === "all") p.delete("cat"); else p.set("cat", next);
    const qs = p.toString();
    window.history.pushState(null, "", qs ? `?${qs}` : window.location.pathname);
  };
  return { cat, apply };
}

/* ------------------------------ comparison slider ------------------------------ */

/**
 * BEFORE fills the frame as the base layer (visible LEFT of the handle).
 * AFTER sits on top and is clipped with inset(0 0 0 pos%) so only the
 * RIGHT side of the handle shows it. Dragging the handle moves the split.
 */
function CompareSlider({ item, large = false }: { item: GalleryItem; large?: boolean }) {
  const [pos, setPos] = useState(50);
  return (
    <div className={`gl-compare ${large ? "gl-compare--large" : ""}`}>
      <img className="gl-compare-img" src={item.before} alt={item.beforeAlt}
        loading={large ? "eager" : "lazy"} decoding="async" />
      <div className="gl-compare-after" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
        <img className="gl-compare-img" src={item.after} alt={item.afterAlt}
          loading={large ? "eager" : "lazy"} decoding="async" />
      </div>
      <div aria-hidden className="gl-compare-line" style={{ left: `${pos}%` }}>
        <span className="gl-compare-knob"><i /><i /></span>
      </div>
      <span className="gl-compare-label gl-compare-label--b">Before</span>
      <span className="gl-compare-label gl-compare-label--a">After</span>
      <input
        className="gl-compare-range" type="range" min={0} max={100} step={0.5} value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Reveal before and after for ${item.title}`}
      />
    </div>
  );
}

/* ------------------------------ hero ------------------------------ */

function GalleryHero() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="gl-hero">
      <div aria-hidden className="gl-glow gl-glow--brass" />
      <div aria-hidden className="gl-glow gl-glow--wine" />
      <div className="gl-inner gl-hero-in">
        <div className={`gl-hero-copy ${v ? "gl-reveal" : ""}`}>
          <p className="gl-eyebrow"><span aria-hidden className="gl-stitch" /> The Transformation Gallery <span aria-hidden className="gl-stitch" /></p>
          <h1 className="gl-h1">See the Difference <em>By Hand</em></h1>
          <p className="gl-hero-sub">
            Drag the handle, filter by piece, and open any comparison full-size.
            Every image here is a labelled sample — real client before/after photos
            will replace them once supplied.
          </p>
          <div className="gl-cta-row">
            <a href="#gallery" className="gl-btn-p">Browse the gallery <Icon name="arrow" className="w-4 h-4" /></a>
            <Link href="/free-estimate" className="gl-btn-g">Start your own transformation</Link>
          </div>
        </div>
        <div className={`gl-hero-visual ${v ? "gl-reveal" : ""}`} style={{ animationDelay: "0.2s" }}>
          <p className="gl-sample-banner">{SAMPLE_LABEL}</p>
          <CompareSlider item={GALLERY[0]} large />
          <p className="gl-hero-hint">Drag, touch, or use ← → arrow keys</p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ filter bar ------------------------------ */

function FilterBar({ cat, apply, count }: { cat: string; apply: (c: string) => void; count: number }) {
  return (
    <div className="gl-filter">
      <div className="gl-inner gl-filter-in">
        <div className="gl-filter-list" role="group" aria-label="Filter gallery by category">
          {CATEGORIES.map((c) => (
            <button key={c.value} type="button"
              aria-pressed={cat === c.value}
              className={`gl-filter-btn ${cat === c.value ? "gl-filter-btn--active" : ""}`}
              onClick={() => apply(c.value)}>
              {c.value === "all" && <Icon name="grid" className="w-4 h-4" />}
              {c.label}
            </button>
          ))}
        </div>
        <p className="gl-count" role="status" aria-live="polite">
          {count} {count === 1 ? "comparison" : "comparisons"}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------ gallery card ------------------------------ */

function GalleryCard({ item, delay, visible, onOpen }: {
  item: GalleryItem; delay: number; visible: boolean; onOpen: (item: GalleryItem, el: HTMLElement) => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  return (
    <article className={`gl-card ${visible ? "gl-reveal" : ""}`} style={{ animationDelay: `${delay}s` }}>
      <button
        ref={btnRef} type="button" className="gl-card-media"
        aria-label={`Open larger before and after view: ${item.title}`}
        onClick={() => btnRef.current && onOpen(item, btnRef.current)}
      >
        <img className="gl-card-img" src={item.before} alt="" aria-hidden loading="lazy" decoding="async"
          style={{ clipPath: "inset(0 50% 0 0)" }} />
        <img className="gl-card-img" src={item.after} alt="" aria-hidden loading="lazy" decoding="async"
          style={{ clipPath: "inset(0 0 0 50%)" }} />
        <span aria-hidden className="gl-card-divider" />
        <span className="gl-card-tag gl-card-tag--b">Before</span>
        <span className="gl-card-tag gl-card-tag--a">After</span>
        <span className="gl-card-expand"><Icon name="expand" className="w-4 h-4" /></span>
        <span className="gl-card-cat">{CATEGORIES.find((c) => c.value === item.category)?.label}</span>
      </button>
      <div className="gl-card-body">
        <h3 className="gl-card-title">{item.title}</h3>
        <p className="gl-card-note">{item.note}</p>
        <p className="gl-card-sample">{SAMPLE_LABEL}</p>
      </div>
    </article>
  );
}

/* ------------------------------ lightbox ------------------------------ */

function Lightbox({ item, onClose }: { item: GalleryItem; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      if (e.key === "Tab" && panelRef.current) {
        const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>("button, input, [href]"));
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [onClose]);

  return (
    <div className="gl-lightbox" role="dialog" aria-modal="true" aria-label={`Before and after: ${item.title}`}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panelRef} className="gl-lightbox-panel">
        <div className="gl-lightbox-head">
          <div>
            <p className="gl-lightbox-cat">{CATEGORIES.find((c) => c.value === item.category)?.label}</p>
            <h2 className="gl-lightbox-title">{item.title}</h2>
          </div>
          <button ref={closeRef} type="button" className="gl-lightbox-close" aria-label="Close larger view" onClick={onClose}>
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>
        <p className="gl-sample-banner gl-sample-banner--lightbox">{SAMPLE_LABEL}</p>
        <CompareSlider item={item} large />
        <p className="gl-lightbox-note">{item.note} Drag the handle or use ← → arrow keys.</p>
      </div>
    </div>
  );
}

/* ------------------------------ gallery grid ------------------------------ */

function GalleryGrid({ cat, apply }: { cat: string; apply: (c: string) => void }) {
  const [ref, v] = useReveal<HTMLElement>();
  const [open, setOpen] = useState<GalleryItem | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const items = useMemo(
    () => GALLERY.filter((g) => cat === "all" || g.category === cat),
    [cat],
  );

  const openItem = useCallback((item: GalleryItem, el: HTMLElement) => {
    triggerRef.current = el;
    setOpen(item);
  }, []);
  const close = useCallback(() => {
    setOpen(null);
    triggerRef.current?.focus();
    triggerRef.current = null;
  }, []);

  return (
    <section ref={ref} id="gallery" className="gl-section">
      <FilterBar cat={cat} apply={apply} count={items.length} />
      <div className="gl-inner">
        <p className="gl-sample-banner gl-sample-banner--top">{SAMPLE_LABEL}</p>
        {items.length > 0 ? (
          <div className="gl-grid">
            {items.map((g, i) => (
              <GalleryCard key={g.id} item={g} delay={i * 0.07} visible={v} onOpen={openItem} />
            ))}
          </div>
        ) : (
          <div className="gl-empty" role="status">
            <h3 className="gl-empty-title">Nothing in this category yet</h3>
            <p className="gl-empty-text">Try another category, or view all comparisons.</p>
            <button type="button" className="gl-btn-p" onClick={() => apply("all")}>View all</button>
          </div>
        )}
      </div>
      {open && <Lightbox item={open} onClose={close} />}
    </section>
  );
}

/* ------------------------------ final CTA ------------------------------ */

function FinalCTA() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="gl-final">
      <img className="gl-final-bg" src={IMG_CTA} alt="" aria-hidden loading="lazy" decoding="async" />
      <div aria-hidden className="gl-final-overlay" />
      <div aria-hidden className="gl-final-grain" />
      <div className={`gl-inner gl-final-in ${v ? "gl-reveal" : ""}`}>
        <p className="gl-eyebrow gl-eyebrow--center gl-eyebrow--light"><Icon name="spark" className="w-4 h-4" /> Your piece next?</p>
        <h2 className="gl-h2">Imagine Your Furniture in the &quot;After&quot;</h2>
        <p className="gl-final-sub">Send a few photos and tell us what you love about the piece — we will reply with a free, no-obligation estimate.</p>
        <div className="gl-cta-row gl-cta-row--center">
          <Link href="/free-estimate" className="gl-btn-light">Get a Free Estimate <Icon name="arrow" className="w-4 h-4" /></Link>
          <a href="tel:+17814473111" className="gl-btn-ghost"><Icon name="phone" className="w-4 h-4" /> 781-447-3111</a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ composed page ------------------------------ */

export default function GalleryPage() {
  const { cat, apply } = useUrlCategory();
  return (
    <>
      <style href="gl-gallery-css" precedence="medium">{CSS}</style>
      <GalleryHero />
      <GalleryGrid cat={cat} apply={apply} />
      <FinalCTA />
    </>
  );
}

/* ------------------------------ styles ------------------------------ */

const CSS = `
:root{
  --gl-burgundy:#7A1F2B; --gl-burgundy-deep:#5E1620; --gl-walnut:#6B4A32;
  --gl-brass:#B98A3E; --gl-brass-soft:#D8B36A; --gl-linen:#FAF6EF; --gl-deep:#1D1714;
  --gl-bg:#241C18;
  --gl-serif:var(--font-playfair),Georgia,"Times New Roman",serif;
  --gl-sans:var(--font-inter),system-ui,-apple-system,"Segoe UI",sans-serif;
}
.gl-inner{max-width:1200px;margin:0 auto;padding:0 20px;position:relative;z-index:2}
@media(min-width:640px){.gl-inner{padding:0 28px}}
@media(min-width:1024px){.gl-inner{padding:0 40px}}

.gl-hero,.gl-section,.gl-final{
  position:relative;overflow:hidden;color:var(--gl-linen);font-family:var(--gl-sans);
  background-color:var(--gl-bg);
  background-image:
    radial-gradient(ellipse 90% 70% at 70% 18%, rgba(185,138,62,.06), transparent 60%),
    radial-gradient(ellipse 70% 60% at 12% 88%, rgba(122,31,43,.12), transparent 65%),
    repeating-linear-gradient(45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    repeating-linear-gradient(-45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    radial-gradient(circle at 48px 48px, rgba(0,0,0,.5) 0 3px, rgba(255,255,255,.04) 4px, transparent 6px);
  background-size:auto,auto,auto,auto,96px 96px;
}
.gl-section{padding:0 0 80px;scroll-margin-top:130px}
@media(min-width:768px){.gl-section{padding:0 0 104px}}

.gl-glow{position:absolute;border-radius:50%;filter:blur(120px);pointer-events:none;z-index:0}
.gl-glow--brass{top:-140px;right:-10%;width:440px;height:440px;background:rgba(185,138,62,.09)}
.gl-glow--wine{bottom:-22%;left:-8%;width:400px;height:400px;background:rgba(122,31,43,.16)}

.gl-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 14px;font-size:12px;font-weight:600;
  letter-spacing:.26em;text-transform:uppercase;color:var(--gl-brass)}
.gl-eyebrow--center{justify-content:center}
.gl-eyebrow--light{color:rgba(250,246,239,.8)}
.gl-stitch{height:1px;width:44px;flex:none;
  background-image:repeating-linear-gradient(90deg,var(--gl-brass) 0 5px,transparent 5px 10px)}
.gl-h1{margin:0;font-family:var(--gl-serif);font-weight:500;line-height:1.05;
  font-size:clamp(2.4rem,5.4vw,4.2rem);color:var(--gl-linen)}
.gl-h1 em{display:block;font-style:italic;color:var(--gl-brass-soft)}
.gl-h2{margin:0 0 14px;font-family:var(--gl-serif);font-weight:500;line-height:1.12;
  font-size:clamp(1.7rem,3.4vw,2.5rem);color:var(--gl-linen)}
.gl-hero-sub{margin:22px 0 0;max-width:52ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.75)}

.gl-cta-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.gl-cta-row--center{justify-content:center}
.gl-btn-p,.gl-btn-g,.gl-btn-light,.gl-btn-ghost{display:inline-flex;align-items:center;gap:8px;justify-content:center;
  min-height:48px;padding:0 22px;border-radius:10px;font-size:15px;font-weight:600;text-decoration:none;
  border:0;cursor:pointer;transition:transform .25s,box-shadow .25s,filter .25s,background .25s,border-color .25s}
.gl-btn-p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--gl-linen);
  box-shadow:0 10px 26px -12px rgba(122,31,43,.9)}
.gl-btn-p:hover{transform:translateY(-2px);filter:brightness(1.12)}
.gl-btn-g{border:1px solid rgba(185,138,62,.55);color:var(--gl-linen);background:transparent}
.gl-btn-g:hover{background:rgba(185,138,62,.12);border-color:var(--gl-brass);transform:translateY(-2px)}
.gl-btn-light{background:var(--gl-linen);color:var(--gl-burgundy);box-shadow:0 10px 26px -12px rgba(0,0,0,.5)}
.gl-btn-light:hover{transform:translateY(-2px);filter:brightness(1.05)}
.gl-btn-ghost{border:1px solid rgba(250,246,239,.4);color:var(--gl-linen);background:transparent}
.gl-btn-ghost:hover{background:rgba(250,246,239,.1);border-color:var(--gl-linen);transform:translateY(-2px)}

.gl-reveal{opacity:0;transform:translateY(26px);animation:gl-fade-up .8s cubic-bezier(.22,.61,.36,1) forwards}
@keyframes gl-fade-up{to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.gl-reveal{animation:none;opacity:1;transform:none}}

/* hero */
.gl-hero{padding:72px 0 64px}
@media(min-width:1024px){.gl-hero{padding:96px 0 80px}}
.gl-hero-in{display:grid;gap:48px;align-items:center;grid-template-columns:1fr}
@media(min-width:1024px){.gl-hero-in{grid-template-columns:1fr 1fr;gap:64px}}
.gl-hero-visual{position:relative}
.gl-hero-hint{margin:12px 0 0;text-align:center;font-size:13px;color:rgba(250,246,239,.6)}

/* sample banner */
.gl-sample-banner{display:inline-flex;align-items:center;gap:8px;margin:0 0 12px;padding:6px 14px;
  border-radius:999px;font-size:12px;font-weight:600;letter-spacing:.04em;color:var(--gl-brass-soft);
  background:rgba(185,138,62,.12);border:1px dashed rgba(185,138,62,.5)}
.gl-sample-banner--top{display:flex;justify-content:center;margin:0 auto 28px;width:fit-content}
.gl-sample-banner--lightbox{margin:0 0 14px}

/* comparison slider */
.gl-compare{position:relative;aspect-ratio:4/3;overflow:hidden;border-radius:16px;
  box-shadow:0 26px 52px -18px rgba(0,0,0,.7),inset 0 0 0 1px rgba(185,138,62,.3)}
.gl-compare--large{aspect-ratio:16/10}
.gl-compare-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.gl-compare-after{position:absolute;inset:0}
.gl-compare-line{position:absolute;top:0;bottom:0;width:2px;background:var(--gl-linen);z-index:3;
  pointer-events:none;box-shadow:0 0 8px rgba(0,0,0,.5)}
.gl-compare-knob{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:44px;height:44px;
  border-radius:50%;background:var(--gl-brass);display:flex;align-items:center;justify-content:center;gap:3px;
  box-shadow:0 6px 14px rgba(0,0,0,.5),0 0 0 2px var(--gl-linen);transition:transform .15s}
.gl-compare:hover .gl-compare-knob{transform:translate(-50%,-50%) scale(1.08)}
.gl-compare-knob i{display:block;width:1px;height:14px;background:var(--gl-deep)}
.gl-compare-label{position:absolute;bottom:12px;z-index:3;background:rgba(29,23,20,.85);padding:4px 12px;
  border-radius:6px;font-size:12px;font-weight:600;color:var(--gl-linen);pointer-events:none}
.gl-compare-label--b{left:12px}.gl-compare-label--a{right:12px}
.gl-compare-range{position:absolute;inset:0;z-index:4;width:100%;height:100%;margin:0;opacity:0;
  cursor:ew-resize;-webkit-appearance:none;appearance:none;background:transparent}
.gl-compare-range::-webkit-slider-thumb{-webkit-appearance:none;width:44px;height:400px}
.gl-compare-range::-moz-range-thumb{width:44px;height:400px;border:0;background:transparent}
.gl-compare-range:focus-visible{outline:2px solid var(--gl-brass);outline-offset:-2px}

/* filter bar */
.gl-filter{position:sticky;top:64px;z-index:30;background:rgba(29,23,20,.92);backdrop-filter:blur(10px);
  border-top:1px solid rgba(185,138,62,.2);border-bottom:1px solid rgba(185,138,62,.2);margin-bottom:36px}
.gl-filter-in{display:flex;align-items:center;gap:16px;padding-top:10px;padding-bottom:10px}
.gl-filter-list{display:flex;gap:6px;overflow-x:auto;flex:1;scrollbar-width:thin;
  scrollbar-color:var(--gl-walnut) transparent;padding:2px}
.gl-filter-list::-webkit-scrollbar{height:6px}
.gl-filter-list::-webkit-scrollbar-thumb{background:var(--gl-walnut);border-radius:6px}
.gl-filter-btn{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;min-height:44px;padding:0 16px;
  border-radius:999px;font-size:13px;font-weight:600;cursor:pointer;color:rgba(250,246,239,.7);
  background:transparent;border:1px solid transparent;transition:color .2s,background .2s,border-color .2s}
.gl-filter-btn:hover{color:var(--gl-linen);background:rgba(185,138,62,.1)}
.gl-filter-btn--active{color:var(--gl-brass-soft);background:rgba(185,138,62,.14);border-color:rgba(185,138,62,.45)}
.gl-count{margin:0;font-size:13px;font-weight:600;color:var(--gl-brass-soft);white-space:nowrap}

/* grid + cards */
.gl-grid{display:grid;gap:22px;grid-template-columns:1fr}
@media(min-width:640px){.gl-grid{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1024px){.gl-grid{grid-template-columns:repeat(3,1fr)}}
.gl-card{display:flex;flex-direction:column;overflow:hidden;border-radius:14px;
  background:rgba(29,23,20,.72);border:1px solid rgba(185,138,62,.22);backdrop-filter:blur(8px);
  transition:transform .3s,border-color .3s,box-shadow .3s}
.gl-card:hover{transform:translateY(-6px);border-color:rgba(185,138,62,.55);box-shadow:0 24px 48px -16px rgba(0,0,0,.65)}
.gl-card-media{position:relative;display:block;width:100%;aspect-ratio:4/3;overflow:hidden;border:0;padding:0;
  cursor:zoom-in;background:var(--gl-deep)}
.gl-card-media:focus-visible{outline:2px solid var(--gl-brass);outline-offset:-2px}
.gl-card-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  transition:transform .8s cubic-bezier(.22,.61,.36,1)}
.gl-card-media:hover .gl-card-img{transform:scale(1.06)}
.gl-card-divider{position:absolute;top:0;bottom:0;left:50%;width:2px;background:var(--gl-linen);
  box-shadow:0 0 8px rgba(0,0,0,.5);pointer-events:none}
.gl-card-tag{position:absolute;bottom:10px;z-index:2;background:rgba(29,23,20,.85);padding:3px 10px;
  border-radius:6px;font-size:12px;font-weight:600;color:var(--gl-linen);pointer-events:none}
.gl-card-tag--b{left:10px}.gl-card-tag--a{right:10px}
.gl-card-expand{position:absolute;top:10px;right:10px;z-index:2;width:36px;height:36px;border-radius:9px;
  display:flex;align-items:center;justify-content:center;color:var(--gl-brass-soft);
  background:rgba(29,23,20,.8);border:1px solid rgba(185,138,62,.45);backdrop-filter:blur(6px);
  transition:transform .25s,background .25s}
.gl-card-media:hover .gl-card-expand{transform:scale(1.08);background:rgba(185,138,62,.28)}
.gl-card-cat{position:absolute;top:10px;left:10px;z-index:2;padding:4px 10px;border-radius:999px;
  font-size:12px;font-weight:600;color:var(--gl-linen);background:rgba(122,31,43,.75);
  border:1px solid rgba(185,138,62,.4)}
.gl-card-body{padding:16px 18px 18px;display:flex;flex-direction:column;gap:6px;flex:1}
.gl-card-title{margin:0;font-family:var(--gl-serif);font-size:18px;font-weight:500;color:var(--gl-linen)}
.gl-card-note{margin:0;font-size:13px;line-height:1.55;color:rgba(250,246,239,.65);flex:1}
.gl-card-sample{margin:6px 0 0;font-size:12px;color:rgba(250,246,239,.5)}

/* empty */
.gl-empty{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;
  padding:56px 24px;border-radius:16px;background:rgba(29,23,20,.5);border:1px dashed rgba(185,138,62,.4)}
.gl-empty-title{margin:0;font-family:var(--gl-serif);font-size:22px;color:var(--gl-linen)}
.gl-empty-text{margin:0;max-width:44ch;font-size:14px;line-height:1.6;color:rgba(250,246,239,.65)}

/* lightbox */
.gl-lightbox{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;
  padding:20px;background:rgba(15,11,9,.86);backdrop-filter:blur(6px);animation:gl-fade .25s ease}
@keyframes gl-fade{from{opacity:0}to{opacity:1}}
.gl-lightbox-panel{width:min(960px,100%);max-height:calc(100dvh - 40px);overflow-y:auto;
  padding:22px;border-radius:18px;background:#201814;border:1px solid rgba(185,138,62,.4);
  box-shadow:0 40px 80px -24px rgba(0,0,0,.9);scrollbar-width:thin;scrollbar-color:var(--gl-walnut) #201814;
  animation:gl-pop .3s cubic-bezier(.22,.61,.36,1)}
.gl-lightbox-panel::-webkit-scrollbar{width:8px}
.gl-lightbox-panel::-webkit-scrollbar-track{background:#201814;border-radius:8px}
.gl-lightbox-panel::-webkit-scrollbar-thumb{background:var(--gl-walnut);border-radius:8px}
@keyframes gl-pop{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
.gl-lightbox-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:12px}
.gl-lightbox-cat{margin:0 0 4px;font-size:12px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:var(--gl-brass)}
.gl-lightbox-title{margin:0;font-family:var(--gl-serif);font-size:24px;font-weight:500;color:var(--gl-linen)}
.gl-lightbox-close{flex:none;width:44px;height:44px;border-radius:10px;cursor:pointer;
  display:flex;align-items:center;justify-content:center;color:var(--gl-linen);
  background:rgba(122,31,43,.4);border:1px solid rgba(185,138,62,.45);transition:background .2s,transform .2s}
.gl-lightbox-close:hover{background:rgba(122,31,43,.7);transform:rotate(90deg)}
.gl-lightbox-close:focus-visible{outline:2px solid var(--gl-brass);outline-offset:2px}
.gl-lightbox-note{margin:14px 0 0;font-size:13px;line-height:1.6;color:rgba(250,246,239,.65)}

/* final CTA with photo background */
.gl-final{position:relative;padding:96px 0}
@media(min-width:768px){.gl-final{padding:120px 0}}
.gl-final-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.gl-final-overlay{position:absolute;inset:0;z-index:1;
  background:linear-gradient(135deg,rgba(29,23,20,.93) 0%,rgba(122,31,43,.78) 50%,rgba(29,23,20,.93) 100%)}
.gl-final-grain{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:.08;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
.gl-final-in{max-width:760px;margin:0 auto;text-align:center;position:relative;z-index:2}
.gl-final-sub{margin:16px auto 0;max-width:56ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.85)}
`;