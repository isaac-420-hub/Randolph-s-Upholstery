"use client";

/**
 * Randolph's Upholstery & Interiors — Fabrics page.
 *
 * SECTION 1: Fabric Finder — style + use filters, aria-live count, clear,
 *   empty state, shareable URL params, back/forward via popstate.
 *
 * SECTION 2: Website Fabric Offer — 20% off upholstery fabric and 10% off
 *   drapery fabric when mentioning the website. Marked [Confirm with client]
 *   because current validity has not been verified.
 *
 * SECTION 3: DIY Fabric — dedicated section explaining fabric is available
 *   for customers' own DIY projects, with links to /contact and /free-estimate.
 *
 * SECTION 4: Yardage Estimator — multi-piece, quantities, +20% large pattern,
 *   round UP to next half yard, exact disclaimer, prefill handoff to
 *   /free-estimate.
 *
 * Custom animated listbox selects (chevron contained, correct layering above
 * cards), no internal section labels, photo-backed final CTA.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

declare module "react" {
  interface StyleHTMLAttributes<T> { href?: string; precedence?: string }
  interface LinkHTMLAttributes<T> { precedence?: string }
}

/* ------------------------------ data ------------------------------ */

type StyleKey = "victorian" | "queen-anne" | "antique" | "channel-tufted" | "country" | "contemporary" | "indoor-outdoor";
type UseKey = "living-room" | "antique" | "outdoor" | "boat";

const STYLE_OPTIONS = [
  { value: "all", label: "All styles" },
  { value: "victorian", label: "Victorian & French Provincial" },
  { value: "queen-anne", label: "Queen Anne" },
  { value: "antique", label: "Antique" },
  { value: "channel-tufted", label: "Channel & Tufted" },
  { value: "country", label: "Country" },
  { value: "contemporary", label: "Contemporary" },
  { value: "indoor-outdoor", label: "Indoor / Outdoor" },
];

const USE_OPTIONS = [
  { value: "all", label: "All uses" },
  { value: "living-room", label: "Living Room" },
  { value: "antique", label: "Antique" },
  { value: "outdoor", label: "Outdoor" },
  { value: "boat", label: "Boat" },
];

type Fabric = {
  id: string; name: string; style: string; styles: StyleKey[];
  bestUse: string; uses: UseKey[]; desc: string; tex: string;
};

const FABRICS: Fabric[] = [
  { id: "brocade", name: "Brocade", style: "Victorian & French Provincial", styles: ["victorian"],
    bestUse: "Ornate formal frames", uses: ["living-room", "antique"],
    desc: "A raised, figured weave with real presence — the classic choice for carved Victorian and French Provincial pieces.", tex: "fb-tex-brocade" },
  { id: "damask", name: "Damask", style: "Queen Anne", styles: ["queen-anne"],
    bestUse: "Elegant period seating", uses: ["living-room", "antique"],
    desc: "Reversible figured patterns in a quieter register; suits the graceful lines of Queen Anne furniture.", tex: "fb-tex-damask" },
  { id: "mohair", name: "Mohair", style: "Antique", styles: ["antique"],
    bestUse: "Antique frames & heirlooms", uses: ["antique", "living-room"],
    desc: "Dense, lustrous pile that wears for decades — a period-respectful velvet-family choice for antiques.", tex: "fb-tex-mohair" },
  { id: "velvet", name: "Velvet", style: "Channel & Tufted", styles: ["channel-tufted"],
    bestUse: "Channels, tufting & deep buttoning", uses: ["living-room"],
    desc: "Soft directional pile that catches light beautifully in channels and tufted backs.", tex: "fb-tex-velvet" },
  { id: "linen", name: "Linen", style: "Country", styles: ["country"],
    bestUse: "Relaxed country interiors", uses: ["living-room"],
    desc: "Breathable natural weave with an honest, relaxed hand — right at home in country-style rooms.", tex: "fb-tex-linen" },
  { id: "chenille", name: "Chenille", style: "Contemporary", styles: ["contemporary"],
    bestUse: "Modern family seating", uses: ["living-room"],
    desc: "Soft, fuzzy yarns give depth and warmth without fuss — a comfortable contemporary default.", tex: "fb-tex-chenille" },
  { id: "sunbrella", name: "Sunbrella", style: "Indoor / Outdoor", styles: ["indoor-outdoor"],
    bestUse: "Patios, boats & sun rooms", uses: ["outdoor", "boat", "living-room"],
    desc: "Solution-dyed performance canvas built for sun and spray — indoor comfort with outdoor manners.", tex: "fb-tex-sunbrella" },
];

const BRANDS = ["Robert Allen", "Kravet", "Duralee", "Greenhouse", "Charlotte Fabrics", "Stroheim"];

type PieceType = "sofa" | "loveseat" | "wing-chair" | "dining-seat" | "ottoman";
const YARDS: Record<PieceType, number> = { sofa: 14, loveseat: 10, "wing-chair": 7, "dining-seat": 0.75, ottoman: 2 };
const PIECE_LABEL: Record<PieceType, string> = {
  sofa: "Sofa", loveseat: "Loveseat", "wing-chair": "Wing Chair", "dining-seat": "Dining Chair Seat", ottoman: "Ottoman",
};
const PIECE_TYPES = Object.keys(YARDS) as PieceType[];
const PIECE_OPTIONS = PIECE_TYPES.map((t) => ({ value: t, label: PIECE_LABEL[t], hint: `${YARDS[t]} yd` }));

const DISCLAIMER = "Example only – the shop will measure your furniture and confirm";
const PREFILL_KEY = "rui-estimate-prefill";
const IMG_CTA = "/images/Home/img-cta.webp";

const NAV_IDS = ["finder", "yardage"] as const;

/**
 * Website fabric offer — original brief states 20% off upholstery fabric and
 * 10% off drapery fabric when mentioning the website. Current validity has not
 * been confirmed, so the offer is marked [Confirm with client] and no
 * expiration date, restrictions, or additional terms are invented.
 */
const FABRIC_OFFER = {
  upholstery: { discount: "20%", label: "Upholstery fabric" },
  drapery:    { discount: "10%", label: "Drapery fabric" },
  condition:  "when you mention the website",
  status:     "[Confirm with client]" as const,
};

/* ------------------------------ icons ------------------------------ */

function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const c = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
  switch (name) {
    case "swatch": return (<svg className={className} {...c}><path d="M4 4h7v16H4Z" /><path d="M11 8h7v12h-7" /><path d="M18 12h2v8h-2" /><path d="M7 17h.01" /></svg>);
    case "filter": return (<svg className={className} {...c}><path d="M3 5h18" /><path d="M6 12h12" /><path d="M10 19h4" /></svg>);
    case "x": return (<svg className={className} {...c}><path d="M6 6l12 12" /><path d="M18 6 6 18" /></svg>);
    case "plus": return (<svg className={className} {...c}><path d="M12 5v14" /><path d="M5 12h14" /></svg>);
    case "minus": return (<svg className={className} {...c}><path d="M5 12h14" /></svg>);
    case "trash": return (<svg className={className} {...c}><path d="M4 7h16" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /><path d="M6 7l1 13h10l1-13" /></svg>);
    case "ruler": return (<svg className={className} {...c}><path d="M3 17 17 3l4 4L7 21l-4-4Z" /><path d="M7 17l2-2" /><path d="M10 14l2-2" /><path d="M13 11l2-2" /></svg>);
    case "arrow": return (<svg className={className} {...c}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
    case "check": return (<svg className={className} {...c}><path d="m5 12 5 5L20 7" /></svg>);
    case "chevron": return (<svg className={className} {...c}><path d="m6 9 6 6 6-6" /></svg>);
    case "spark": return (<svg className={className} {...c}><path d="M12 3v4" /><path d="M12 17v4" /><path d="M3 12h4" /><path d="M17 12h4" /><path d="m5.6 5.6 2.8 2.8" /><path d="m15.6 15.6 2.8 2.8" /><path d="m5.6 18.4 2.8-2.8" /><path d="m15.6 8.4 2.8-2.8" /></svg>);
    case "empty": return (<svg className={className} {...c}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /><path d="M8.5 11h5" /></svg>);
    case "link": return (<svg className={className} {...c}><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5" /><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5" /></svg>);
    case "reset": return (<svg className={className} {...c}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>);
    case "tag": return (<svg className={className} {...c}><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z" /><circle cx="8" cy="8" r="1.5" /></svg>);
    case "scissors": return (<svg className={className} {...c}><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M8.5 7.5 20 19" /><path d="M8.5 16.5 20 5" /></svg>);
    case "info": return (<svg className={className} {...c}><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></svg>);
    default: return null;
  }
}

/* ------------------------------ custom select ------------------------------ */

type SelOption = { value: string; label: string; hint?: string };

function Select({ id, value, options, onChange, compact = false }: {
  id: string; value: string; options: SelOption[]; onChange: (v: string) => void; compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      setActive(Math.max(0, options.findIndex((o) => o.value === value)));
      listRef.current?.focus();
    }
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.children[active] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const choose = (v: string) => { onChange(v); setOpen(false); btnRef.current?.focus(); };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(options[active].value); }
    else if (e.key === "Escape") { e.preventDefault(); setOpen(false); btnRef.current?.focus(); }
    else if (e.key === "Tab") { setOpen(false); }
  };

  const onBtnKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
      e.preventDefault(); setOpen(true);
    }
  };

  return (
    <div ref={rootRef} className={`fb-sel ${compact ? "fb-sel--compact" : ""} ${open ? "fb-sel--open" : ""}`}>
      <button
        ref={btnRef} id={id} type="button" className="fb-sel-trigger"
        aria-haspopup="listbox" aria-expanded={open}
        onClick={() => setOpen((o) => !o)} onKeyDown={onBtnKey}
      >
        <span className="fb-sel-value">{selected.label}</span>
        {selected.hint && <span className="fb-sel-hint-inline">{selected.hint}</span>}
        <span aria-hidden className={`fb-sel-chevron ${open ? "fb-sel-chevron--open" : ""}`}>
          <Icon name="chevron" className="w-4 h-4" />
        </span>
      </button>
      {open && (
        <ul
          ref={listRef} role="listbox" tabIndex={-1} aria-labelledby={id}
          aria-activedescendant={`${id}-opt-${active}`}
          className="fb-sel-list" onKeyDown={onListKey}
        >
          {options.map((o, i) => (
            <li
              key={o.value} id={`${id}-opt-${i}`} role="option" aria-selected={o.value === value}
              className={`fb-sel-opt ${i === active ? "fb-sel-opt--active" : ""} ${o.value === value ? "fb-sel-opt--selected" : ""}`}
              onMouseEnter={() => setActive(i)} onClick={() => choose(o.value)}
            >
              <span className="fb-sel-opt-label">{o.label}</span>
              {o.hint && <span className="fb-sel-opt-hint">{o.hint}</span>}
              {o.value === value && <span className="fb-sel-opt-check"><Icon name="check" className="w-4 h-4" /></span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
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

function useUrlFilters() {
  const [style, setStyle] = useState<string>("all");
  const [use, setUse] = useState<string>("all");
  useEffect(() => {
    const read = () => {
      const p = new URLSearchParams(window.location.search);
      setStyle(p.get("style") ?? "all");
      setUse(p.get("use") ?? "all");
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  const apply = (nextStyle: string, nextUse: string) => {
    setStyle(nextStyle); setUse(nextUse);
    const p = new URLSearchParams(window.location.search);
    if (nextStyle === "all") p.delete("style"); else p.set("style", nextStyle);
    if (nextUse === "all") p.delete("use"); else p.set("use", nextUse);
    const qs = p.toString();
    window.history.pushState(null, "", qs ? `?${qs}` : window.location.pathname);
  };
  return { style, use, apply };
}

/* ------------------------------ hero ------------------------------ */

function FabricsHero() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="fb-hero">
      <div aria-hidden className="fb-glow fb-glow--brass" />
      <div aria-hidden className="fb-glow fb-glow--wine" />
      <div className="fb-inner fb-hero-in">
        <div className={`fb-hero-copy ${v ? "fb-reveal" : ""}`}>
          <p className="fb-eyebrow"><span aria-hidden className="fb-stitch" /> The Fabric Library <span aria-hidden className="fb-stitch" /></p>
          <h1 className="fb-h1">Find the Fabric Your Piece <em>Was Waiting For</em></h1>
          <p className="fb-hero-sub">
            Seven fabric families, matched to furniture style and to how the room is
            used — then a yardage estimator so you can plan before you buy.
          </p>
          <div className="fb-cta-row">
            <a href="#finder" className="fb-btn-p">Open the fabric finder <Icon name="arrow" className="w-4 h-4" /></a>
            <a href="#yardage" className="fb-btn-g"><Icon name="ruler" className="w-4 h-4" /> Estimate yardage</a>
          </div>
        </div>
        <div className={`fb-hero-visual ${v ? "fb-reveal" : ""}`} style={{ animationDelay: "0.2s" }}>
          <div className="fb-fan" aria-hidden>
            {FABRICS.map((f, i) => (
              <span key={f.id} className={`fb-fan-card ${f.tex}`} style={{ ["--i" as string]: i }} />
            ))}
          </div>
          <div className="fb-years"><Icon name="spark" className="w-5 h-5" /><span>7 Fabric<br />Families</span></div>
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
    <nav aria-label="Page sections" className="fb-jump">
      <div className="fb-inner fb-jump-in">
        <div className="fb-jump-list">
          <a href="#finder" onClick={(e) => jump(e, "finder")} aria-current={active === "finder" ? "true" : undefined}
            className={`fb-jump-link ${active === "finder" ? "fb-jump-active" : ""}`}>Fabric Finder</a>
          <a href="#yardage" onClick={(e) => jump(e, "yardage")} aria-current={active === "yardage" ? "true" : undefined}
            className={`fb-jump-link ${active === "yardage" ? "fb-jump-active" : ""}`}>Yardage Estimator</a>
        </div>
      </div>
    </nav>
  );
}

/* ------------------------------ finder ------------------------------ */

function FabricCard({ f, delay, visible }: { f: Fabric; delay: number; visible: boolean }) {
  return (
    <article className={`fb-card ${visible ? "fb-reveal" : ""}`} style={{ animationDelay: `${delay}s` }}>
      <div className={`fb-card-swatch ${f.tex}`}>
        <span className="fb-card-name">{f.name}</span>
      </div>
      <div className="fb-card-body">
        <p className="fb-card-style"><Icon name="swatch" className="w-3.5 h-3.5" /> {f.style}</p>
        <p className="fb-card-use"><strong>Best use:</strong> {f.bestUse}</p>
        <p className="fb-card-desc">{f.desc}</p>
        <div className="fb-card-tags">
          {f.uses.map((u) => (
            <span key={u} className="fb-tag">{USE_OPTIONS.find((o) => o.value === u)?.label}</span>
          ))}
        </div>
        <Link href={`/free-estimate?fabric=${f.id}`} className="fb-card-link">
          Ask about {f.name} <Icon name="arrow" className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}

function FinderSection() {
  const [ref, v] = useReveal<HTMLElement>();
  const { style, use, apply } = useUrlFilters();
  const results = useMemo(
    () => FABRICS.filter((f) =>
      (style === "all" || f.styles.includes(style as StyleKey)) &&
      (use === "all" || f.uses.includes(use as UseKey))),
    [style, use],
  );
  const filtered = style !== "all" || use !== "all";

  return (
    <section ref={ref} id="finder" className="fb-section">
      <div className="fb-inner">
        <div className={`fb-head ${v ? "fb-reveal" : ""}`}>
          <h2 className="fb-h2">Fabric Finder</h2>
          <p className="fb-sub">Filter by furniture style and intended use. The address bar updates so you can share or bookmark any combination.</p>
        </div>

        <div className={`fb-controls ${v ? "fb-reveal" : ""}`} style={{ animationDelay: "0.1s" }}>
          <div className="fb-field">
            <label htmlFor="fb-style" className="fb-label"><Icon name="filter" className="w-4 h-4" /> Furniture style</label>
            <Select id="fb-style" value={style} options={STYLE_OPTIONS} onChange={(s) => apply(s, use)} />
          </div>
          <div className="fb-field">
            <label htmlFor="fb-use" className="fb-label"><Icon name="filter" className="w-4 h-4" /> Intended use</label>
            <Select id="fb-use" value={use} options={USE_OPTIONS} onChange={(u) => apply(style, u)} />
          </div>
          <button type="button" className="fb-btn-g fb-clear" onClick={() => apply("all", "all")} disabled={!filtered}>
            <Icon name="x" className="w-4 h-4" /> Clear filters
          </button>
          <p className="fb-count" role="status" aria-live="polite">
            {results.length} {results.length === 1 ? "fabric" : "fabrics"} match{results.length === 1 ? "es" : ""}
            {filtered ? " your filters" : ""}
          </p>
        </div>

        {results.length > 0 ? (
          <div className="fb-grid">
            {results.map((f, i) => <FabricCard key={f.id} f={f} delay={i * 0.06} visible={v} />)}
          </div>
        ) : (
          <div className="fb-empty" role="status">
            <span className="fb-empty-icon"><Icon name="empty" className="w-8 h-8" /></span>
            <h3 className="fb-empty-title">No fabric matches that combination</h3>
            <p className="fb-empty-text">Try a different style or use — or clear the filters to see all seven families.</p>
            <button type="button" className="fb-btn-p" onClick={() => apply("all", "all")}>
              <Icon name="reset" className="w-4 h-4" /> Clear filters
            </button>
          </div>
        )}

        <div className={`fb-brands ${v ? "fb-reveal" : ""}`}>
          <p className="fb-brands-title"><Icon name="link" className="w-4 h-4" /> Mills we work with</p>
          <div className="fb-brands-list">
            {BRANDS.map((b) => <span key={b} className="fb-brand">{b}</span>)}
          </div>
          <p className="fb-brands-note">Current brand availability: {FABRIC_OFFER.status}</p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ website fabric offer ------------------------------ */

function WebsiteOfferSection() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="fb-section fb-section--offer">
      <div className="fb-inner">
        <div className={`fb-offer-card ${v ? "fb-reveal" : ""}`}>
          <p className="fb-offer-eyebrow">
            <Icon name="tag" className="w-4 h-4" />
            Website fabric offer
          </p>
          <h2 className="fb-h2">A Discount When You Mention the Website</h2>
          <p className="fb-offer-sub">
            The original project brief records two discounts that were offered to
            visitors who mentioned the website:
          </p>
          <div className="fb-offer-grid">
            <div className="fb-offer-item">
              <span className="fb-offer-pct">{FABRIC_OFFER.upholstery.discount}</span>
              <span className="fb-offer-label">off {FABRIC_OFFER.upholstery.label}</span>
            </div>
            <div className="fb-offer-item">
              <span className="fb-offer-pct">{FABRIC_OFFER.drapery.discount}</span>
              <span className="fb-offer-label">off {FABRIC_OFFER.drapery.label}</span>
            </div>
          </div>
          <p className="fb-offer-condition">
            Applied when you mention the website.
          </p>
          <div className="fb-offer-notice">
            <Icon name="info" className="w-4 h-4" />
            <span>
              Current validity of this offer: <strong>{FABRIC_OFFER.status}</strong>.
              No expiration date, restrictions, or additional terms are shown here
              until the shop confirms them.
            </span>
          </div>
          <div className="fb-cta-row fb-cta-row--center">
            <Link href="/free-estimate" className="fb-btn-p">
              Ask about the offer <Icon name="arrow" className="w-4 h-4" />
            </Link>
            <a href="tel:+17814473111" className="fb-btn-g">
              <Icon name="ruler" className="w-4 h-4" /> Call the workshop
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ DIY fabric ------------------------------ */

function DiyFabricSection() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} id="diy" className="fb-section fb-section--alt">
      <div className="fb-inner fb-diy-in">
        <div className={`fb-diy-copy ${v ? "fb-reveal" : ""}`}>
          <p className="fb-eyebrow">For your own projects</p>
          <h2 className="fb-h2">Fabric for DIY Projects</h2>
          <p className="fb-sub">
            You do not have to have us do the work to buy the fabric. Randolph&apos;s
            Upholstery &amp; Interiors sells fabric to customers who want to tackle
            their own reupholstery, cushion refill, or home-sewing projects.
          </p>
          <ul className="fb-diy-list">
            <li>
              <span className="fb-diy-icon"><Icon name="scissors" className="w-4 h-4" /></span>
              <span>Bring a swatch, a photo, or just an idea — the shop will help you pick a fabric that suits the piece and the room.</span>
            </li>
            <li>
              <span className="fb-diy-icon"><Icon name="ruler" className="w-4 h-4" /></span>
              <span>Use the Yardage Estimator on this page to plan how much fabric you may need before you visit.</span>
            </li>
            <li>
              <span className="fb-diy-icon"><Icon name="link" className="w-4 h-4" /></span>
              <span>Ask about availability, widths, and whether a fabric is suitable for your project — no minimum order is published here.</span>
            </li>
          </ul>
          <div className="fb-cta-row">
            <Link href="/contact" className="fb-btn-p">
              Ask about fabric selection <Icon name="arrow" className="w-4 h-4" />
            </Link>
            <Link href="/free-estimate" className="fb-btn-g">
              Get a free estimate <Icon name="arrow" className="w-4 h-4" />
            </Link>
          </div>
          <p className="fb-diy-note">
            Prices, minimum orders, and in-stock availability are not published on
            this site — contact the shop directly for current details.
          </p>
        </div>
        <div className={`fb-diy-visual ${v ? "fb-reveal" : ""}`} style={{ animationDelay: "0.15s" }}>
          <div className="fb-swatch-stack">
            <span className="fb-sw fb-sw-1" />
            <span className="fb-sw fb-sw-2" />
            <span className="fb-sw fb-sw-3" />
            <span className="fb-sw fb-sw-4" />
            <span className="fb-sw fb-sw-5" />
            <span className="fb-sw fb-sw-6" />
          </div>
          <p className="fb-swatch-cap"><Icon name="swatch" className="w-4 h-4" /> Swatch library in the workshop</p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ yardage ------------------------------ */

type Row = { id: number; type: PieceType; qty: number };

function YardageSection() {
  const [ref, v] = useReveal<HTMLElement>();
  const router = useRouter();
  const nextId = useRef(3);
  const [rows, setRows] = useState<Row[]>([
    { id: 1, type: "sofa", qty: 1 },
    { id: 2, type: "wing-chair", qty: 1 },
  ]);
  const [largePattern, setLargePattern] = useState(false);

  const base = useMemo(() => rows.reduce((s, r) => s + YARDS[r.type] * r.qty, 0), [rows]);
  const withPattern = largePattern ? base * 1.2 : base;
  const final = Math.ceil(withPattern * 2) / 2;
  const fmt = (n: number) => n.toFixed(2).replace(/\.?0+$/, "");

  const setQty = (id: number, qty: number) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, qty: Math.min(20, Math.max(1, qty)) } : r)));
  const setType = (id: number, type: PieceType) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, type } : r)));
  const remove = (id: number) => setRows((rs) => rs.filter((r) => r.id !== id));
  const add = (type: PieceType) => setRows((rs) => [...rs, { id: nextId.current++, type, qty: 1 }]);
  const reset = () => { setRows([]); setLargePattern(false); };

  const useInEstimate = () => {
    const pieces = rows.map((r) => `${r.type}:${r.qty}`).join(",");
    const payload = { pieces: rows.map((r) => ({ type: r.type, qty: r.qty })), yards: final, largePattern, savedAt: Date.now() };
    try { window.localStorage.setItem(PREFILL_KEY, JSON.stringify(payload)); } catch { /* query params still carry the data */ }
    const q = new URLSearchParams();
    if (pieces) q.set("pieces", pieces);
    q.set("yards", String(final));
    if (largePattern) q.set("pattern", "1");
    router.push(`/free-estimate?${q.toString()}`);
  };

  return (
    <section ref={ref} id="yardage" className="fb-section fb-section--alt">
      <div className="fb-inner">
        <div className={`fb-head ${v ? "fb-reveal" : ""}`}>
          <h2 className="fb-h2">Fabric Yardage Estimator</h2>
          <p className="fb-sub">Add your pieces, set quantities, and flag a large pattern. We round up to the next half yard so you are never short.</p>
        </div>

        <div className="fb-yard-in">
          <div className={`fb-yard-controls ${v ? "fb-reveal" : ""}`} style={{ animationDelay: "0.1s" }}>
            <p className="fb-quick-label">Quick add</p>
            <div className="fb-quick">
              {PIECE_TYPES.map((t) => (
                <button key={t} type="button" className="fb-chip" onClick={() => add(t)}>
                  <Icon name="plus" className="w-3.5 h-3.5" /> {PIECE_LABEL[t]}
                  <span className="fb-chip-yd">{YARDS[t]} yd</span>
                </button>
              ))}
            </div>

            <ul className="fb-rows">
              {rows.map((r) => (
                <li key={r.id} className="fb-row">
                  <Select id={`fb-row-${r.id}`} compact value={r.type} options={PIECE_OPTIONS}
                    onChange={(t) => setType(r.id, t as PieceType)} />
                  <div className="fb-stepper">
                    <button type="button" aria-label={`Decrease ${PIECE_LABEL[r.type]} quantity`} onClick={() => setQty(r.id, r.qty - 1)} disabled={r.qty <= 1}>
                      <Icon name="minus" className="w-4 h-4" />
                    </button>
                    <span className="fb-qty" aria-live="polite">{r.qty}</span>
                    <button type="button" aria-label={`Increase ${PIECE_LABEL[r.type]} quantity`} onClick={() => setQty(r.id, r.qty + 1)} disabled={r.qty >= 20}>
                      <Icon name="plus" className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="fb-row-yd">{fmt(YARDS[r.type] * r.qty)} yd</span>
                  <button type="button" className="fb-row-remove" aria-label={`Remove ${PIECE_LABEL[r.type]}`} onClick={() => remove(r.id)}>
                    <Icon name="trash" className="w-4 h-4" />
                  </button>
                </li>
              ))}
              {rows.length === 0 && (
                <li className="fb-row-empty">No pieces yet — use quick add above to start.</li>
              )}
            </ul>

            <label className="fb-switch">
              <input type="checkbox" role="switch" checked={largePattern} onChange={(e) => setLargePattern(e.target.checked)} />
              <span className="fb-switch-track" aria-hidden><span className="fb-switch-thumb" /></span>
              <span className="fb-switch-text">My fabric has a large pattern <em>(+20% for matching repeats)</em></span>
            </label>

            <div className="fb-yard-actions">
              <button type="button" className="fb-btn-g" onClick={reset}><Icon name="reset" className="w-4 h-4" /> Reset</button>
            </div>
            <p className="fb-disclaimer">{DISCLAIMER}</p>
          </div>

          <aside className={`fb-result ${v ? "fb-reveal" : ""}`} style={{ animationDelay: "0.2s" }}>
            <p className="fb-result-label">Estimated fabric needed</p>
            <p className="fb-result-number"><span>{final}</span> yards</p>
            <dl className="fb-breakdown">
              <div><dt>Base requirement</dt><dd>{fmt(base)} yd</dd></div>
              {largePattern && (
                <div><dt>Large pattern +20%</dt><dd>{fmt(base)} × 1.2 = {fmt(withPattern)} yd</dd></div>
              )}
              <div><dt>Rounded up to next ½ yd</dt><dd>{final} yd</dd></div>
            </dl>
            <p className="fb-disclaimer fb-disclaimer--result">{DISCLAIMER}</p>
            <button type="button" className="fb-btn-p fb-use" onClick={useInEstimate} disabled={rows.length === 0}>
              Use this in my estimate <Icon name="arrow" className="w-4 h-4" />
            </button>
            <p className="fb-result-note">Not a guaranteed measurement — the shop confirms after seeing your piece.</p>
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ final CTA (photo background) ------------------------------ */

function FinalCTA() {
  const [ref, v] = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="fb-final">
      <img className="fb-final-bg" src={IMG_CTA} alt="" aria-hidden loading="lazy" decoding="async" />
      <div aria-hidden className="fb-final-overlay" />
      <div aria-hidden className="fb-final-grain" />
      <div className={`fb-inner fb-final-in ${v ? "fb-reveal" : ""}`}>
        <p className="fb-eyebrow fb-eyebrow--center fb-eyebrow--light">Swatches in hand?</p>
        <h2 className="fb-h2 fb-h2--light">Bring Them to the Workshop</h2>
        <p className="fb-final-sub">Send photos of your piece and the fabric you love — we will confirm suitability, yardage and a free estimate.</p>
        <div className="fb-cta-row fb-cta-row--center">
          <Link href="/free-estimate" className="fb-btn-light">Get a Free Estimate <Icon name="arrow" className="w-4 h-4" /></Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ composed page ------------------------------ */

export default function FabricsPage() {
  return (
    <>
      <style href="fb-fabrics-css" precedence="medium">{CSS}</style>
      <FabricsHero />
      <SectionNav />
      <FinderSection />
      <WebsiteOfferSection />
      <DiyFabricSection />
      <YardageSection />
      <FinalCTA />
    </>
  );
}

/* ------------------------------ styles ------------------------------ */

const CSS = `
:root{
  --fb-burgundy:#7A1F2B; --fb-burgundy-deep:#5E1620; --fb-walnut:#6B4A32;
  --fb-brass:#B98A3E; --fb-brass-soft:#D8B36A; --fb-linen:#FAF6EF; --fb-deep:#1D1714;
  --fb-bg:#241C18;
  --fb-serif:var(--font-playfair),Georgia,"Times New Roman",serif;
  --fb-sans:var(--font-inter),system-ui,-apple-system,"Segoe UI",sans-serif;
}
.fb-inner{max-width:1200px;margin:0 auto;padding:0 20px;position:relative;z-index:2}
@media(min-width:640px){.fb-inner{padding:0 28px}}
@media(min-width:1024px){.fb-inner{padding:0 40px}}

.fb-hero,.fb-section,.fb-final{
  position:relative;overflow:hidden;color:var(--fb-linen);font-family:var(--fb-sans);
  background-color:var(--fb-bg);
  background-image:
    radial-gradient(ellipse 90% 70% at 70% 18%, rgba(185,138,62,.06), transparent 60%),
    radial-gradient(ellipse 70% 60% at 12% 88%, rgba(122,31,43,.12), transparent 65%),
    repeating-linear-gradient(45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    repeating-linear-gradient(-45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    radial-gradient(circle at 48px 48px, rgba(0,0,0,.5) 0 3px, rgba(255,255,255,.04) 4px, transparent 6px);
  background-size:auto,auto,auto,auto,96px 96px;
}
.fb-section{padding:72px 0;scroll-margin-top:130px}
@media(min-width:768px){.fb-section{padding:96px 0}}
.fb-section--alt{background-color:#201814}
.fb-section + .fb-section{border-top:1px solid rgba(185,138,62,.14)}

/* offer section — distinct warm burgundy band */
.fb-section--offer{
  background-color:#2A1818;
  background-image:
    radial-gradient(ellipse 80% 60% at 20% 20%, rgba(185,138,62,.12), transparent 60%),
    radial-gradient(ellipse 60% 50% at 85% 80%, rgba(122,31,43,.25), transparent 65%);
}

.fb-glow{position:absolute;border-radius:50%;filter:blur(120px);pointer-events:none;z-index:0}
.fb-glow--brass{top:-140px;right:-10%;width:440px;height:440px;background:rgba(185,138,62,.09)}
.fb-glow--wine{bottom:-22%;left:-8%;width:400px;height:400px;background:rgba(122,31,43,.16)}

.fb-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 14px;font-size:12px;font-weight:600;
  letter-spacing:.26em;text-transform:uppercase;color:var(--fb-brass)}
.fb-eyebrow--center{justify-content:center}
.fb-eyebrow--light{color:rgba(250,246,239,.8)}
.fb-stitch{height:1px;width:44px;flex:none;
  background-image:repeating-linear-gradient(90deg,var(--fb-brass) 0 5px,transparent 5px 10px)}
.fb-h1{margin:0;font-family:var(--fb-serif);font-weight:500;line-height:1.05;
  font-size:clamp(2.4rem,5.4vw,4.2rem);color:var(--fb-linen)}
.fb-h1 em{display:block;font-style:italic;color:var(--fb-brass-soft)}
.fb-h2{margin:0 0 14px;font-family:var(--fb-serif);font-weight:500;line-height:1.12;
  font-size:clamp(1.7rem,3.4vw,2.5rem);color:var(--fb-linen)}
.fb-h2--light{color:var(--fb-linen)}
.fb-sub{margin:0 auto;max-width:64ch;font-size:15px;line-height:1.7;color:rgba(250,246,239,.72)}
.fb-head{text-align:center;max-width:760px;margin:0 auto 40px}

.fb-cta-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.fb-cta-row--center{justify-content:center}
.fb-btn-p,.fb-btn-g,.fb-btn-light{display:inline-flex;align-items:center;gap:8px;justify-content:center;
  min-height:48px;padding:0 22px;border-radius:10px;font-size:15px;font-weight:600;text-decoration:none;
  border:0;cursor:pointer;transition:transform .25s,box-shadow .25s,filter .25s,background .25s,border-color .25s,opacity .25s}
.fb-btn-p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--fb-linen);
  box-shadow:0 10px 26px -12px rgba(122,31,43,.9)}
.fb-btn-p:hover{transform:translateY(-2px);filter:brightness(1.12)}
.fb-btn-p:disabled{opacity:.45;cursor:not-allowed;transform:none;filter:none}
.fb-btn-g{border:1px solid rgba(185,138,62,.55);color:var(--fb-linen);background:transparent}
.fb-btn-g:hover{background:rgba(185,138,62,.12);border-color:var(--fb-brass);transform:translateY(-2px)}
.fb-btn-g:disabled{opacity:.4;cursor:not-allowed;transform:none}
.fb-btn-light{background:var(--fb-linen);color:var(--fb-burgundy);box-shadow:0 10px 26px -12px rgba(0,0,0,.5)}
.fb-btn-light:hover{transform:translateY(-2px);filter:brightness(1.05)}

.fb-reveal{opacity:0;transform:translateY(26px);animation:fb-fade-up .8s cubic-bezier(.22,.61,.36,1) forwards}
@keyframes fb-fade-up{to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.fb-reveal{animation:none;opacity:1;transform:none}}

/* hero */
.fb-hero{padding:72px 0 84px}
@media(min-width:1024px){.fb-hero{padding:96px 0 104px}}
.fb-hero-in{display:grid;gap:56px;align-items:center;grid-template-columns:1fr}
@media(min-width:1024px){.fb-hero-in{grid-template-columns:1.05fr .95fr;gap:64px}}
.fb-hero-sub{margin:22px 0 0;max-width:52ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.75)}
.fb-hero-visual{position:relative;max-width:460px;margin:0 auto;width:100%;min-height:320px}
.fb-fan{position:relative;height:320px}
.fb-fan-card{position:absolute;left:50%;top:50%;width:150px;height:210px;border-radius:14px;
  border:1px solid rgba(250,246,239,.14);box-shadow:0 20px 40px -16px rgba(0,0,0,.7);
  transform:translate(-50%,-50%) rotate(calc((var(--i) - 3) * 14deg)) translateY(calc(abs(var(--i) - 3) * 6px));
  transform-origin:50% 120%;transition:transform .5s cubic-bezier(.22,.61,.36,1)}
.fb-fan:hover .fb-fan-card{transform:translate(-50%,-50%) rotate(calc((var(--i) - 3) * 22deg)) translateY(-8px)}
.fb-years{position:absolute;top:-6px;right:0;z-index:5;display:flex;align-items:center;gap:10px;
  padding:12px 16px;border-radius:12px;color:var(--fb-brass-soft);
  background:rgba(29,23,20,.85);border:1px solid rgba(185,138,62,.4);backdrop-filter:blur(8px);
  box-shadow:0 18px 34px -14px rgba(0,0,0,.7)}
.fb-years span{font-size:13px;font-weight:600;line-height:1.2;color:var(--fb-linen)}

/* sticky nav */
.fb-jump{position:sticky;top:64px;z-index:30;background:rgba(29,23,20,.92);backdrop-filter:blur(10px);
  border-top:1px solid rgba(185,138,62,.2);border-bottom:1px solid rgba(185,138,62,.2)}
.fb-jump-in{display:flex;align-items:center;gap:16px;padding-top:10px;padding-bottom:10px}
.fb-jump-list{display:flex;gap:6px;overflow-x:auto;flex:1;scrollbar-width:thin;
  scrollbar-color:var(--fb-walnut) transparent;padding:2px}
.fb-jump-list::-webkit-scrollbar{height:6px}
.fb-jump-list::-webkit-scrollbar-thumb{background:var(--fb-walnut);border-radius:6px}
.fb-jump-link{display:inline-flex;align-items:center;white-space:nowrap;min-height:44px;padding:0 16px;
  border-radius:999px;font-size:13px;font-weight:600;text-decoration:none;color:rgba(250,246,239,.7);
  border:1px solid transparent;transition:color .2s,background .2s,border-color .2s}
.fb-jump-link:hover{color:var(--fb-linen);background:rgba(185,138,62,.1)}
.fb-jump-active{color:var(--fb-brass-soft);background:rgba(185,138,62,.14);border-color:rgba(185,138,62,.45)}
.fb-jump-cta{display:none;min-height:44px;padding:0 18px;font-size:14px}
@media(min-width:1024px){.fb-jump-cta{display:inline-flex}}

/* textures */
.fb-tex-brocade{background:
  radial-gradient(circle at 25% 25%, rgba(216,179,106,.5) 0 6%, transparent 7%),
  radial-gradient(circle at 75% 75%, rgba(216,179,106,.5) 0 6%, transparent 7%),
  repeating-linear-gradient(45deg,#7A1F2B 0 8px,#5E1620 8px 16px)}
.fb-tex-damask{background:
  radial-gradient(ellipse 40% 26% at 50% 30%, rgba(250,246,239,.28) 0 60%, transparent 61%),
  radial-gradient(ellipse 40% 26% at 50% 78%, rgba(250,246,239,.28) 0 60%, transparent 61%),
  linear-gradient(160deg,#6B4A32,#4a3222)}
.fb-tex-mohair{background:
  radial-gradient(circle at 30% 20%, rgba(255,255,255,.22), transparent 50%),
  repeating-linear-gradient(0deg,#5E1620 0 2px,#7A1F2B 2px 4px)}
.fb-tex-velvet{background:
  linear-gradient(115deg, rgba(255,255,255,.20) 0 18%, transparent 30%),
  linear-gradient(135deg,#8A2433,#5E1620 60%,#7A1F2B)}
.fb-tex-linen{background:
  repeating-linear-gradient(90deg,#FAF6EF 0 2px,#ECE2CF 2px 4px),
  repeating-linear-gradient(0deg,transparent 0 2px,rgba(0,0,0,.06) 2px 4px)}
.fb-tex-chenille{background:repeating-linear-gradient(0deg,#8a6a48 0 4px,#6B4A32 4px 8px)}
.fb-tex-sunbrella{background:repeating-linear-gradient(90deg,#B98A3E 0 14px,#FAF6EF 14px 28px)}

/* custom select + layering */
.fb-sel{position:relative;z-index:1;min-width:0}
.fb-sel--open{z-index:60}
.fb-sel-trigger{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;
  padding:0 14px;border-radius:10px;cursor:pointer;text-align:left;
  background:rgba(29,23,20,.85);border:1px solid rgba(185,138,62,.4);color:var(--fb-linen);
  font-size:14px;font-weight:500;transition:border-color .2s,box-shadow .2s,background .2s}
.fb-sel--compact .fb-sel-trigger{min-height:44px;font-size:14px}
.fb-sel-trigger:hover{border-color:var(--fb-brass);background:rgba(29,23,20,.95)}
.fb-sel-trigger:focus-visible{outline:2px solid var(--fb-brass);outline-offset:2px}
.fb-sel--open .fb-sel-trigger{border-color:var(--fb-brass);box-shadow:0 0 0 3px rgba(185,138,62,.15)}
.fb-sel-value{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fb-sel-hint-inline{font-size:12px;color:var(--fb-brass-soft);white-space:nowrap}
.fb-sel-chevron{flex:none;width:28px;height:28px;margin-right:-4px;border-radius:8px;
  display:flex;align-items:center;justify-content:center;color:var(--fb-brass-soft);
  background:rgba(185,138,62,.12);transition:transform .3s cubic-bezier(.22,.61,.36,1),background .2s}
.fb-sel-chevron--open{transform:rotate(180deg);background:rgba(185,138,62,.28)}
.fb-sel-list{position:absolute;top:calc(100% + 6px);left:0;right:0;z-index:60;margin:0;padding:6px;
  list-style:none;max-height:264px;overflow-y:auto;border-radius:12px;
  background:#1D1714;border:1px solid rgba(185,138,62,.45);
  box-shadow:0 24px 48px -16px rgba(0,0,0,.8);
  scrollbar-width:thin;scrollbar-color:var(--fb-walnut) #1D1714;
  animation:fb-pop .22s cubic-bezier(.22,.61,.36,1)}
.fb-sel-list::-webkit-scrollbar{width:8px}
.fb-sel-list::-webkit-scrollbar-track{background:#1D1714;border-radius:8px}
.fb-sel-list::-webkit-scrollbar-thumb{background:var(--fb-walnut);border-radius:8px}
.fb-sel-list::-webkit-scrollbar-thumb:hover{background:var(--fb-brass)}
.fb-sel-list:focus-visible{outline:2px solid var(--fb-brass);outline-offset:2px}
@keyframes fb-pop{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
.fb-sel-opt{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;cursor:pointer;
  font-size:14px;color:rgba(250,246,239,.85);transition:background .15s,color .15s}
.fb-sel-opt--active{background:rgba(185,138,62,.14);color:var(--fb-linen)}
.fb-sel-opt--selected{color:var(--fb-brass-soft);font-weight:600}
.fb-sel-opt-label{flex:1;min-width:0}
.fb-sel-opt-hint{font-size:12px;color:rgba(250,246,239,.5)}
.fb-sel-opt--selected .fb-sel-opt-hint{color:var(--fb-brass-soft)}
.fb-sel-opt-check{flex:none;color:var(--fb-brass-soft)}

/* finder controls */
.fb-controls{position:relative;z-index:20;display:grid;gap:14px;align-items:end;grid-template-columns:1fr;
  margin-bottom:28px;padding:18px;border-radius:14px;background:rgba(29,23,20,.6);
  border:1px solid rgba(185,138,62,.22);backdrop-filter:blur(8px)}
@media(min-width:768px){.fb-controls{grid-template-columns:1fr 1fr auto auto}}
.fb-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.fb-label{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;letter-spacing:.14em;
  text-transform:uppercase;color:var(--fb-brass)}
.fb-clear{min-height:48px}
.fb-count{margin:0;font-size:13px;font-weight:600;color:var(--fb-brass-soft);white-space:nowrap}

/* fabric cards */
.fb-grid{position:relative;z-index:1;display:grid;gap:20px;grid-template-columns:1fr}
@media(min-width:640px){.fb-grid{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1024px){.fb-grid{grid-template-columns:repeat(3,1fr)}}
.fb-card{position:relative;z-index:1;display:flex;flex-direction:column;overflow:hidden;border-radius:14px;
  background:rgba(29,23,20,.72);border:1px solid rgba(185,138,62,.22);backdrop-filter:blur(8px);
  transition:transform .3s,border-color .3s,box-shadow .3s}
.fb-card:hover{transform:translateY(-6px);border-color:rgba(185,138,62,.55);box-shadow:0 24px 48px -16px rgba(0,0,0,.65)}
.fb-card-swatch{position:relative;height:120px;display:flex;align-items:flex-end;padding:12px}
.fb-card-name{font-family:var(--fb-serif);font-size:20px;color:var(--fb-linen);
  background:rgba(29,23,20,.72);padding:4px 12px;border-radius:8px;border:1px solid rgba(185,138,62,.3)}
.fb-card-body{padding:16px 18px 18px;display:flex;flex-direction:column;gap:8px;flex:1}
.fb-card-style{display:flex;align-items:center;gap:8px;margin:0;font-size:12px;font-weight:600;
  letter-spacing:.12em;text-transform:uppercase;color:var(--fb-brass)}
.fb-card-use{margin:0;font-size:13px;color:rgba(250,246,239,.8)}
.fb-card-use strong{color:var(--fb-brass-soft);font-weight:600}
.fb-card-desc{margin:0;font-size:13px;line-height:1.6;color:rgba(250,246,239,.65);flex:1}
.fb-card-tags{display:flex;flex-wrap:wrap;gap:6px}
.fb-tag{padding:3px 10px;border-radius:999px;font-size:12px;color:rgba(250,246,239,.75);
  background:rgba(185,138,62,.1);border:1px solid rgba(185,138,62,.28)}
.fb-card-link{display:inline-flex;align-items:center;gap:6px;margin-top:6px;font-size:13px;font-weight:600;
  color:var(--fb-brass-soft);text-decoration:none;transition:gap .25s,color .25s}
.fb-card-link:hover{gap:10px;color:var(--fb-linen)}

/* empty state */
.fb-empty{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;
  padding:56px 24px;border-radius:16px;background:rgba(29,23,20,.5);border:1px dashed rgba(185,138,62,.4)}
.fb-empty-icon{width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  color:var(--fb-brass-soft);background:rgba(185,138,62,.12);border:1px solid rgba(185,138,62,.35)}
.fb-empty-title{margin:0;font-family:var(--fb-serif);font-size:22px;color:var(--fb-linen)}
.fb-empty-text{margin:0;max-width:44ch;font-size:14px;line-height:1.6;color:rgba(250,246,239,.65)}

/* brands */
.fb-brands{margin-top:36px;padding:20px;border-radius:14px;background:rgba(29,23,20,.5);
  border:1px solid rgba(185,138,62,.2)}
.fb-brands-title{display:flex;align-items:center;gap:8px;margin:0 0 12px;font-size:12px;font-weight:600;
  letter-spacing:.18em;text-transform:uppercase;color:var(--fb-brass)}
.fb-brands-list{display:flex;flex-wrap:wrap;gap:8px}
.fb-brand{padding:6px 14px;border-radius:999px;background:rgba(185,138,62,.08);
  border:1px solid rgba(185,138,62,.25);font-size:13px;color:var(--fb-linen);
  transition:background .2s,border-color .2s,color .2s}
.fb-brand:hover{background:rgba(185,138,62,.18);border-color:var(--fb-brass);color:var(--fb-brass-soft)}
.fb-brands-note{margin:12px 0 0;font-size:12px;color:rgba(250,246,239,.55)}

/* offer banner */
.fb-offer-card{position:relative;max-width:900px;margin:0 auto;padding:40px 32px;border-radius:20px;
  background:linear-gradient(135deg,rgba(122,31,43,.55),rgba(29,23,20,.85));
  border:1px solid rgba(185,138,62,.45);backdrop-filter:blur(8px);
  box-shadow:0 30px 60px -20px rgba(0,0,0,.7);text-align:center}
.fb-offer-eyebrow{display:inline-flex;align-items:center;gap:10px;margin:0 0 18px;
  font-size:12px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--fb-brass-soft);
  padding:6px 16px;border-radius:999px;background:rgba(185,138,62,.15);border:1px solid rgba(185,138,62,.4)}
.fb-offer-sub{margin:0 auto 24px;max-width:56ch;font-size:15px;line-height:1.7;color:rgba(250,246,239,.8)}
.fb-offer-grid{display:grid;gap:16px;grid-template-columns:1fr;margin:0 auto 24px;max-width:520px}
@media(min-width:640px){.fb-offer-grid{grid-template-columns:repeat(2,1fr)}}
.fb-offer-item{display:flex;flex-direction:column;align-items:center;gap:6px;padding:22px 18px;
  border-radius:14px;background:rgba(29,23,20,.55);border:1px solid rgba(185,138,62,.3)}
.fb-offer-pct{font-family:var(--fb-serif);font-size:clamp(2.4rem,6vw,3.4rem);font-weight:500;
  color:var(--fb-brass-soft);line-height:1}
.fb-offer-label{font-size:14px;font-weight:600;color:var(--fb-linen)}
.fb-offer-condition{margin:0 0 20px;font-size:14px;color:rgba(250,246,239,.75)}
.fb-offer-notice{display:flex;align-items:flex-start;gap:12px;margin:0 auto 28px;max-width:640px;
  padding:12px 16px;border-radius:10px;font-size:13px;line-height:1.55;
  color:rgba(250,246,239,.8);background:rgba(185,138,62,.1);border:1px dashed rgba(185,138,62,.5);text-align:left}
.fb-offer-notice strong{color:var(--fb-brass-soft)}

/* DIY fabric */
.fb-diy-in{display:grid;gap:48px;align-items:center;grid-template-columns:1fr}
@media(min-width:1024px){.fb-diy-in{grid-template-columns:1.1fr .9fr;gap:64px}}
.fb-diy-list{list-style:none;margin:24px 0 0;padding:0;display:flex;flex-direction:column;gap:14px}
.fb-diy-list li{display:flex;gap:14px;align-items:flex-start;font-size:14px;line-height:1.6;color:rgba(250,246,239,.8)}
.fb-diy-icon{flex:none;width:34px;height:34px;border-radius:9px;background:rgba(185,138,62,.12);
  border:1px solid rgba(185,138,62,.35);color:var(--fb-brass-soft);
  display:flex;align-items:center;justify-content:center}
.fb-diy-note{margin:20px 0 0;font-size:12px;color:rgba(250,246,239,.55);font-style:italic}
.fb-diy-visual{position:relative}
.fb-swatch-stack{position:relative;aspect-ratio:1/1;max-width:340px;margin:0 auto}
.fb-sw{position:absolute;border-radius:14px;box-shadow:0 16px 32px -12px rgba(0,0,0,.6);
  border:1px solid rgba(250,246,239,.1);transition:transform .4s cubic-bezier(.22,.61,.36,1)}
.fb-swatch-stack:hover .fb-sw{transform:translateY(-6px) rotate(0deg) !important}
.fb-sw-1{inset:0 30% 30% 0;background:linear-gradient(135deg,#8A2433,#5E1620);transform:rotate(-6deg)}
.fb-sw-2{inset:0 0 40% 30%;background:repeating-linear-gradient(45deg,#6B4A32 0 5px,#57392A 5px 10px);transform:rotate(-3deg)}
.fb-sw-3{inset:30% 0 0 30%;background:repeating-linear-gradient(0deg,#B98A3E 0 3px,#9C722C 3px 6px);transform:rotate(2deg)}
.fb-sw-4{inset:30% 30% 0 0;background:repeating-linear-gradient(90deg,#FAF6EF 0 2px,#ECE2CF 2px 4px);transform:rotate(5deg)}
.fb-sw-5{inset:40% 10% 10% 40%;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.2),transparent 45%),linear-gradient(135deg,#4A6B7A,#2C4048);transform:rotate(-4deg)}
.fb-sw-6{inset:10% 40% 40% 10%;background:repeating-linear-gradient(0deg,#8B6F47 0 4px,#6B5234 4px 8px);transform:rotate(4deg)}
.fb-swatch-cap{display:flex;align-items:center;justify-content:center;gap:8px;margin:18px 0 0;
  font-size:13px;color:rgba(250,246,239,.6)}

/* yardage */
.fb-yard-in{display:grid;gap:28px;grid-template-columns:1fr;align-items:start}
@media(min-width:1024px){.fb-yard-in{grid-template-columns:1.15fr .85fr;gap:36px}
  .fb-result{position:sticky;top:140px}}
.fb-yard-controls{position:relative;z-index:20;padding:22px;border-radius:16px;background:rgba(29,23,20,.6);
  border:1px solid rgba(185,138,62,.22);backdrop-filter:blur(8px)}
.fb-quick-label{margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.18em;
  text-transform:uppercase;color:var(--fb-brass)}
.fb-quick{display:flex;flex-wrap:wrap;gap:8px}
.fb-chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:999px;
  font-size:13px;font-weight:600;color:var(--fb-linen);cursor:pointer;
  background:rgba(185,138,62,.1);border:1px solid rgba(185,138,62,.35);
  transition:background .2s,border-color .2s,transform .2s}
.fb-chip:hover{background:rgba(185,138,62,.22);border-color:var(--fb-brass);transform:translateY(-2px)}
.fb-chip-yd{font-size:12px;color:var(--fb-brass-soft);font-weight:500}
.fb-rows{list-style:none;margin:18px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}
.fb-row{display:grid;gap:10px;align-items:center;grid-template-columns:minmax(0,1fr) auto auto auto;
  padding:12px;border-radius:12px;background:rgba(29,23,20,.55);border:1px solid rgba(185,138,62,.18)}
@media(max-width:639px){.fb-row{grid-template-columns:minmax(0,1fr) auto}
  .fb-row-yd{grid-column:1}.fb-row-remove{grid-column:2;justify-self:end}}
.fb-stepper{display:inline-flex;align-items:center;gap:4px;border:1px solid rgba(185,138,62,.35);
  border-radius:10px;padding:4px;background:rgba(29,23,20,.7)}
.fb-stepper button{width:36px;height:36px;border:0;border-radius:8px;cursor:pointer;
  display:flex;align-items:center;justify-content:center;color:var(--fb-brass-soft);
  background:rgba(185,138,62,.12);transition:background .2s}
.fb-stepper button:hover:not(:disabled){background:rgba(185,138,62,.3)}
.fb-stepper button:disabled{opacity:.35;cursor:not-allowed}
.fb-qty{min-width:32px;text-align:center;font-size:15px;font-weight:600;color:var(--fb-linen)}
.fb-row-yd{font-size:13px;color:var(--fb-brass-soft);white-space:nowrap}
.fb-row-remove{width:40px;height:40px;border:1px solid rgba(122,31,43,.5);border-radius:10px;cursor:pointer;
  display:flex;align-items:center;justify-content:center;color:#e08a95;background:rgba(122,31,43,.18);
  transition:background .2s,color .2s}
.fb-row-remove:hover{background:rgba(122,31,43,.45);color:var(--fb-linen)}
.fb-row-empty{padding:18px;text-align:center;font-size:14px;color:rgba(250,246,239,.6);
  border:1px dashed rgba(185,138,62,.35);border-radius:12px}
.fb-switch{display:flex;align-items:center;gap:12px;margin-top:18px;cursor:pointer}
.fb-switch input{position:absolute;opacity:0;width:1px;height:1px}
.fb-switch-track{flex:none;width:52px;height:30px;border-radius:999px;position:relative;
  background:rgba(250,246,239,.12);border:1px solid rgba(185,138,62,.4);transition:background .25s}
.fb-switch-thumb{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;
  background:var(--fb-brass-soft);transition:transform .25s cubic-bezier(.22,.61,.36,1)}
.fb-switch input:checked + .fb-switch-track{background:rgba(122,31,43,.7)}
.fb-switch input:checked + .fb-switch-track .fb-switch-thumb{transform:translateX(22px);background:var(--fb-linen)}
.fb-switch input:focus-visible + .fb-switch-track{outline:2px solid var(--fb-brass);outline-offset:2px}
.fb-switch-text{font-size:14px;color:rgba(250,246,239,.85)}
.fb-switch-text em{color:rgba(250,246,239,.55);font-style:normal;font-size:13px}
.fb-yard-actions{margin-top:16px}
.fb-disclaimer{margin:16px 0 0;padding:10px 14px;border-radius:10px;font-size:13px;line-height:1.5;
  color:rgba(250,246,239,.75);background:rgba(185,138,62,.08);border:1px dashed rgba(185,138,62,.45)}
.fb-result{position:relative;z-index:10;padding:26px;border-radius:16px;
  background:linear-gradient(160deg,rgba(122,31,43,.35),rgba(29,23,20,.85));
  border:1px solid rgba(185,138,62,.4);backdrop-filter:blur(8px);box-shadow:0 26px 52px -18px rgba(0,0,0,.7)}
.fb-result-label{margin:0 0 6px;font-size:12px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--fb-brass)}
.fb-result-number{margin:0;font-family:var(--fb-serif);color:var(--fb-linen);font-size:20px}
.fb-result-number span{font-size:clamp(3rem,7vw,4.4rem);line-height:1;color:var(--fb-brass-soft)}
.fb-breakdown{margin:18px 0 0;display:flex;flex-direction:column;gap:8px}
.fb-breakdown div{display:flex;justify-content:space-between;gap:12px;font-size:13px;
  padding-bottom:8px;border-bottom:1px solid rgba(185,138,62,.18)}
.fb-breakdown dt{color:rgba(250,246,239,.65)}
.fb-breakdown dd{margin:0;color:var(--fb-linen);font-weight:600;text-align:right}
.fb-disclaimer--result{margin-top:16px}
.fb-use{width:100%;margin-top:16px}
.fb-result-note{margin:12px 0 0;font-size:12px;line-height:1.5;color:rgba(250,246,239,.55)}

/* final CTA with photo background */
.fb-final{position:relative;padding:100px 0}
@media(min-width:768px){.fb-final{padding:128px 0}}
.fb-final-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.fb-final-overlay{position:absolute;inset:0;z-index:1;
  background:linear-gradient(135deg,rgba(29,23,20,.93) 0%,rgba(122,31,43,.78) 50%,rgba(29,23,20,.93) 100%)}
.fb-final-grain{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:.08;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
.fb-final-in{max-width:760px;margin:0 auto;text-align:center;position:relative;z-index:2}
.fb-final-sub{margin:16px auto 0;max-width:56ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.85)}

.fb-inner a:focus-visible,.fb-inner button:focus-visible,.fb-jump a:focus-visible{outline:2px solid var(--fb-brass);outline-offset:2px}
`;