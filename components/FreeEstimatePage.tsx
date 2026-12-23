"use client";

/**
 * Randolph's Upholstery & Interiors — Free Estimate (4 steps, browser-only).
 * Step 1 furniture (up to 5 pieces, conditions, add/remove) · Step 2 photos
 * (≤5, JPG/PNG/WebP, ≤8 MB, previews, sizes, remove, validation) · Step 3
 * fabric + drop-off/pickup (ZIP when pickup) + notes (300 chars, live counter)
 * · Step 4 contact (10-digit phone) + full summary + exact success message.
 * Draft saved to localStorage (photos never persist), Start Over, progress
 * indicator, Back/Next, per-step validation, keyboard accessible, 6 FAQs.
 * Accepts prefill from the Yardage Estimator (?pieces=&yards=&pattern=) and
 * Fabric Finder (?fabric=).
 */

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

declare module "react" {
  interface StyleHTMLAttributes<T> { href?: string; precedence?: string }
  interface LinkHTMLAttributes<T> { precedence?: string }
}

/* ------------------------------ data ------------------------------ */

const PIECE_TYPES = ["Sofa", "Loveseat", "Wing Chair", "Dining Chair", "Ottoman", "Cushions", "Boat Seat", "Other"];
const CONDITIONS = ["Fabric worn", "Cushions flat", "Springs or frame damaged"];
const FABRIC_OPTIONS = [
  { value: "own", label: "I have my own fabric" },
  { value: "help", label: "I need help choosing fabric" },
  { value: "finder", label: "I want to select fabric from the Fabric Finder" },
];
const FABRIC_NAMES: Record<string, string> = {
  brocade: "Brocade", damask: "Damask", mohair: "Mohair", velvet: "Velvet",
  linen: "Linen", chenille: "Chenille", sunbrella: "Sunbrella",
};
const PREFILL_TYPE: Record<string, string> = {
  sofa: "Sofa", loveseat: "Loveseat", "wing-chair": "Wing Chair", "dining-seat": "Dining Chair", ottoman: "Ottoman",
};

const MAX_PIECES = 5;
const MAX_PHOTOS = 5;
const MAX_BYTES = 8 * 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];
const NOTES_MAX = 300;
const DRAFT_KEY = "rui-estimate-draft";
const PREFILL_KEY = "rui-estimate-prefill";
const SUCCESS_MESSAGE = "This is a request only – the shop will contact you";

const STEP_LABELS = ["Furniture", "Photos", "Fabric & Collection", "Contact & Summary"];

const FAQS = [
  { q: "How do I request an estimate?", a: "Complete the four steps on this page and submit, or call 781-447-3111 during opening hours. The shop reviews your details and contacts you. Typical reply time: [Confirm with client]." },
  { q: "Can I provide my own fabric?", a: "Yes — choose “I have my own fabric” in step 3. The shop checks suitability before cutting. Any handling or minimum-yardage notes for customer fabric: [Confirm with client]." },
  { q: "Can the shop help me choose fabric?", a: "Yes — choose “I need help choosing fabric” and the workshop will guide you by furniture style and room use, drawing on mills such as Robert Allen, Kravet and Duralee. Current availability: [Confirm with client]." },
  { q: "Can I submit photographs of my furniture?", a: "Yes — step 2 accepts up to five JPG, PNG or WebP photos, each up to 8 MB. Photos help the shop prepare your estimate. In this concept form photos stay on your device and are not uploaded anywhere." },
  { q: "Is pickup and delivery available?", a: "Yes — choose pickup in step 3 and enter your five-digit ZIP. Pick-up and delivery are priced by distance. Exact service area: [Confirm with client]." },
  { q: "How is fabric yardage calculated?", a: "Yardage depends on piece type, style and pattern repeat. The Fabric page estimator gives example quantities only; the shop measures your furniture and confirms the final yardage. Specific allowances: [Confirm with client]." },
];

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap";

/* ------------------------------ types ------------------------------ */

type Piece = { id: number; type: string; qty: number; conditions: string[] };
type Photo = { id: number; name: string; size: number; url: string };
type Draft = {
  pieces: Piece[]; fabric: string; collection: string; zip: string; notes: string;
  name: string; email: string; phone: string;
};

/* ------------------------------ icons ------------------------------ */

function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const c = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
  switch (name) {
    case "plus": return (<svg className={className} {...c}><path d="M12 5v14" /><path d="M5 12h14" /></svg>);
    case "minus": return (<svg className={className} {...c}><path d="M5 12h14" /></svg>);
    case "trash": return (<svg className={className} {...c}><path d="M4 7h16" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /><path d="M6 7l1 13h10l1-13" /></svg>);
    case "chevron": return (<svg className={className} {...c}><path d="m6 9 6 6 6-6" /></svg>);
    case "check": return (<svg className={className} {...c}><path d="m5 12 5 5L20 7" /></svg>);
    case "camera": return (<svg className={className} {...c}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2Z" /><circle cx="12" cy="13" r="4" /></svg>);
    case "upload": return (<svg className={className} {...c}><path d="M12 16V4" /><path d="m6 10 6-6 6 6" /><path d="M4 20h16" /></svg>);
    case "arrow": return (<svg className={className} {...c}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
    case "left": return (<svg className={className} {...c}><path d="m15 6-6 6 6 6" /></svg>);
    case "reset": return (<svg className={className} {...c}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>);
    case "alert": return (<svg className={className} {...c}><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4" /><path d="M12 17h.01" /></svg>);
    case "info": return (<svg className={className} {...c}><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></svg>);
    case "phone": return (<svg className={className} {...c}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" /></svg>);
    case "sofa": return (<svg className={className} {...c}><path d="M4 18v-3a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3" /><path d="M2 18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v1Z" /><path d="M6 12V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" /></svg>);
    default: return null;
  }
}

/* ------------------------------ custom select ------------------------------ */

function FeSelect({ id, value, options, onChange, invalid }: {
  id: string; value: string; options: string[]; onChange: (v: string) => void; invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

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
      setActive(Math.max(0, options.indexOf(value)));
      listRef.current?.focus();
    }
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;
    (listRef.current?.children[active] as HTMLElement | undefined)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const choose = (v: string) => { onChange(v); setOpen(false); btnRef.current?.focus(); };
  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(options[active]); }
    else if (e.key === "Escape") { e.preventDefault(); setOpen(false); btnRef.current?.focus(); }
    else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div ref={rootRef} className={`fe-sel ${open ? "fe-sel--open" : ""} ${invalid ? "fe-sel--invalid" : ""}`}>
      <button ref={btnRef} id={id} type="button" className="fe-sel-trigger" aria-haspopup="listbox"
        aria-expanded={open} aria-invalid={invalid || undefined} onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setOpen(true); } }}>
        <span className={`fe-sel-value ${value ? "" : "fe-sel-value--ph"}`}>{value || "Choose a type…"}</span>
        <span aria-hidden className={`fe-sel-chevron ${open ? "fe-sel-chevron--open" : ""}`}><Icon name="chevron" className="w-4 h-4" /></span>
      </button>
      {open && (
        <ul ref={listRef} role="listbox" tabIndex={-1} aria-labelledby={id}
          aria-activedescendant={`${id}-opt-${active}`} className="fe-sel-list" onKeyDown={onListKey}>
          {options.map((o, i) => (
            <li key={o} id={`${id}-opt-${i}`} role="option" aria-selected={o === value}
              className={`fe-sel-opt ${i === active ? "fe-sel-opt--active" : ""} ${o === value ? "fe-sel-opt--selected" : ""}`}
              onMouseEnter={() => setActive(i)} onClick={() => choose(o)}>
              <span>{o}</span>
              {o === value && <Icon name="check" className="w-4 h-4" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------ helpers ------------------------------ */

function fmtSize(bytes: number): string {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* ------------------------------ FAQ accordion ------------------------------ */

function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const last = FAQS.length - 1;
    if (e.key === "ArrowDown") { e.preventDefault(); btnRefs.current[(i + 1) % (last + 1)]?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); btnRefs.current[(i - 1 + last + 1) % (last + 1)]?.focus(); }
    else if (e.key === "Home") { e.preventDefault(); btnRefs.current[0]?.focus(); }
    else if (e.key === "End") { e.preventDefault(); btnRefs.current[last]?.focus(); }
  };
  return (
    <section className="fe-section fe-faq-section">
      <div className="fe-inner">
        <div className="fe-head">
          <p className="fe-eyebrow fe-eyebrow--center">Good to know</p>
          <h2 className="fe-h2">Frequently Asked Questions</h2>
        </div>
        <div className="fe-faq">
          {FAQS.map((f, i) => (
            <div key={f.q} className={`fe-faq-item ${open === i ? "fe-faq-item--open" : ""}`}>
              <h3>
                <button
                  ref={(el) => { btnRefs.current[i] = el; }}
                  type="button" className="fe-faq-btn" aria-expanded={open === i}
                  aria-controls={`fe-faq-panel-${i}`} id={`fe-faq-btn-${i}`}
                  onClick={() => setOpen(open === i ? null : i)} onKeyDown={(e) => onKey(e, i)}>
                  <span>{f.q}</span>
                  <span aria-hidden className={`fe-faq-chev ${open === i ? "fe-faq-chev--open" : ""}`}><Icon name="chevron" className="w-4 h-4" /></span>
                </button>
              </h3>
              <div id={`fe-faq-panel-${i}`} role="region" aria-labelledby={`fe-faq-btn-${i}`} className="fe-faq-panel">
                <p className="fe-faq-text">{f.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ main page ------------------------------ */

export default function FreeEstimatePage() {
  const [step, setStep] = useState(1);
  const [pieces, setPieces] = useState<Piece[]>([{ id: 1, type: "", qty: 1, conditions: [] }]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoErrors, setPhotoErrors] = useState<string[]>([]);
  const [fabric, setFabric] = useState("");
  const [collection, setCollection] = useState("");
  const [zip, setZip] = useState("");
  const [notes, setNotes] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [restored, setRestored] = useState(false);
  const nextId = useRef(2);
  const headRef = useRef<HTMLHeadingElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  /* restore draft + apply estimator / finder prefill once */
  useEffect(() => {
    let draft: Draft | null = null;
    try { draft = JSON.parse(window.localStorage.getItem(DRAFT_KEY) ?? "null"); } catch { draft = null; }
    if (draft) {
      setPieces(Array.isArray(draft.pieces) && draft.pieces.length ? draft.pieces : [{ id: 1, type: "", qty: 1, conditions: [] }]);
      nextId.current = Math.max(2, ...draft.pieces.map((p) => p.id + 1));
      setFabric(draft.fabric ?? ""); setCollection(draft.collection ?? ""); setZip(draft.zip ?? "");
      setNotes(draft.notes ?? ""); setName(draft.name ?? ""); setEmail(draft.email ?? ""); setPhone(draft.phone ?? "");
      setRestored(true);
    }
    const q = new URLSearchParams(window.location.search);
    let prefill: { pieces?: { type: string; qty: number }[]; yards?: number } | null = null;
    try { prefill = JSON.parse(window.localStorage.getItem(PREFILL_KEY) ?? "null"); } catch { prefill = null; }
    const qp = q.get("pieces");
    const fromQuery = qp ? qp.split(",").map((s) => {
      const [t, n] = s.split(":");
      return { type: PREFILL_TYPE[t] ?? "Other", qty: Math.max(1, Math.min(20, Number(n) || 1)) };
    }) : null;
    const src = fromQuery ?? (prefill?.pieces?.map((p) => ({ type: PREFILL_TYPE[p.type] ?? p.type, qty: p.qty })) ?? null);
    if (src?.length) {
      setPieces(src.slice(0, MAX_PIECES).map((p, i) => ({ id: i + 1, type: p.type, qty: p.qty, conditions: [] })));
      nextId.current = Math.min(MAX_PIECES, src.length) + 1;
    }
    const extra: string[] = [];
    const yards = q.get("yards") ?? (prefill?.yards ? String(prefill.yards) : null);
    if (yards) extra.push(`Estimated yardage (example only): ${yards} yd.`);
    const fab = q.get("fabric");
    if (fab && FABRIC_NAMES[fab]) { setFabric("finder"); extra.push(`Fabric of interest: ${FABRIC_NAMES[fab]}.`); }
    if (extra.length) setNotes((n) => `${n ? n + " " : ""}${extra.join(" ")}`.slice(0, NOTES_MAX));
    try { window.localStorage.removeItem(PREFILL_KEY); } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* persist draft (never photos) */
  useEffect(() => {
    if (submitted) return;
    const draft: Draft = { pieces, fabric, collection, zip, notes, name, email, phone };
    try { window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* private mode */ }
  }, [pieces, fabric, collection, zip, notes, name, email, phone, submitted]);

  useEffect(() => {
    headRef.current?.focus({ preventScroll: true });
  }, [step, submitted]);

  useEffect(() => () => { photos.forEach((p) => URL.revokeObjectURL(p.url)); }, [photos]);

  /* piece helpers */
  const setPiece = (id: number, patch: Partial<Piece>) =>
    setPieces((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const addPiece = () => setPieces((ps) => (ps.length >= MAX_PIECES ? ps : [...ps, { id: nextId.current++, type: "", qty: 1, conditions: [] }]));
  const removePiece = (id: number) => setPieces((ps) => (ps.length === 1 ? ps : ps.filter((p) => p.id !== id)));
  const toggleCondition = (id: number, cond: string) =>
    setPieces((ps) => ps.map((p) => p.id === id
      ? { ...p, conditions: p.conditions.includes(cond) ? p.conditions.filter((c) => c !== cond) : [...p.conditions, cond] }
      : p));

  /* photo helpers */
  const onFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const errs: string[] = [];
    const next = [...photos];
    for (const f of files) {
      if (next.length >= MAX_PHOTOS) { errs.push(`You can upload up to ${MAX_PHOTOS} photos.`); break; }
      if (!OK_TYPES.includes(f.type)) { errs.push(`“${f.name}” is not supported — use JPG, PNG or WebP.`); continue; }
      if (f.size > MAX_BYTES) { errs.push(`“${f.name}” is ${fmtSize(f.size)} — the limit is 8 MB per photo.`); continue; }
      next.push({ id: nextId.current++, name: f.name, size: f.size, url: URL.createObjectURL(f) });
    }
    setPhotos(next);
    setPhotoErrors(errs);
    e.target.value = "";
  };
  const removePhoto = (id: number) => {
    setPhotos((ps) => {
      const target = ps.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return ps.filter((p) => p.id !== id);
    });
  };

  /* validation */
  const validate = (s: number): Record<string, string> => {
    const e: Record<string, string> = {};
    if (s === 1) {
      pieces.forEach((p, i) => {
        if (!p.type) e[`piece-type-${p.id}`] = `Piece ${i + 1}: choose a furniture type.`;
        if (p.qty < 1) e[`piece-qty-${p.id}`] = `Piece ${i + 1}: quantity must be at least 1.`;
      });
    }
    if (s === 3) {
      if (!fabric) e.fabric = "Choose a fabric option.";
      if (!collection) e.collection = "Choose drop-off or pickup.";
      if (collection === "pickup" && !/^\d{5}$/.test(zip)) e.zip = "Enter a valid 5-digit US ZIP code.";
      if (notes.length > NOTES_MAX) e.notes = `Notes must be ${NOTES_MAX} characters or fewer.`;
    }
    if (s === 4) {
      if (!name.trim()) e.name = "Enter your full name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = "Enter a valid email address.";
      if (phone.replace(/\D/g, "").length !== 10) e.phone = "Enter a US phone number with exactly 10 digits.";
    }
    return e;
  };

  const goNext = () => {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length === 0) setStep((s) => Math.min(4, s + 1));
  };
  const goBack = () => { setErrors({}); setStep((s) => Math.max(1, s - 1)); };
  const goTo = (s: number) => { if (s < step) { setErrors({}); setStep(s); } };

  const submit = () => {
    const e = validate(4);
    setErrors(e);
    if (Object.keys(e).length === 0) setSubmitted(true);
  };

  const startOver = () => {
    photos.forEach((p) => URL.revokeObjectURL(p.url));
    setPhotos([]); setPhotoErrors([]);
    setPieces([{ id: 1, type: "", qty: 1, conditions: [] }]); nextId.current = 2;
    setFabric(""); setCollection(""); setZip(""); setNotes("");
    setName(""); setEmail(""); setPhone("");
    setErrors({}); setSubmitted(false); setRestored(false); setStep(1);
    try { window.localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
  };

  const err = (k: string) => errors[k];
  const completed = useMemo(() => [1, 2, 3, 4].map((s) => Object.keys(validate(s)).length === 0), [pieces, fabric, collection, zip, notes, name, email, phone]);

  return (
    <>
      <style href="fe-estimate-css" precedence="medium">{CSS}</style>
      <link rel="stylesheet" precedence="default" href={FONT_URL} />

      <section className="fe-hero">
        <div aria-hidden className="fe-glow fe-glow--brass" />
        <div className="fe-inner fe-hero-in">
          <p className="fe-eyebrow"><span aria-hidden className="fe-stitch" /> Free Estimate <span aria-hidden className="fe-stitch" /></p>
          <h1 className="fe-h1">Tell Us About <em>Your Piece</em></h1>
          <p className="fe-hero-sub">
            Four quick steps — furniture, photos, fabric and collection, then your
            contact details. Your entries are saved on this device so you can finish
            later; photos are never stored.
          </p>
        </div>
      </section>

      <section className="fe-section">
        <div className="fe-inner fe-form-wrap">

          {submitted ? (
            <div className="fe-success" role="status">
              <span className="fe-success-icon"><Icon name="check" className="w-8 h-8" /></span>
              <h2 className="fe-h2">{SUCCESS_MESSAGE}</h2>
              <p className="fe-success-text">
                Thank you, {name.split(" ")[0] || "friend"}. Your request details are listed in your
                saved draft on this device. Nothing has been transmitted — in the live site the shop
                would receive this and reply to you.
              </p>
              <div className="fe-cta-row fe-cta-row--center">
                <button type="button" className="fe-btn-p" onClick={startOver}><Icon name="reset" className="w-4 h-4" /> Start a new request</button>
                <Link href="/services" className="fe-btn-g">Browse services</Link>
              </div>
            </div>
          ) : (
            <div className="fe-card">
              {/* progress */}
              <ol className="fe-progress" aria-label="Estimate progress">
                {STEP_LABELS.map((label, i) => {
                  const n = i + 1;
                  const state = n === step ? "current" : completed[i] ? "done" : "todo";
                  return (
                    <li key={label} className={`fe-progress-item fe-progress--${state}`}>
                      <button type="button" className="fe-progress-btn" onClick={() => goTo(n)}
                        aria-current={n === step ? "step" : undefined}
                        disabled={n > step}>
                        <span className="fe-progress-dot" aria-hidden>
                          {state === "done" ? <Icon name="check" className="w-3.5 h-3.5" /> : n}
                        </span>
                        <span className="fe-progress-label">{label}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {restored && (
                <p className="fe-notice" role="status">
                  <Icon name="info" className="w-4 h-4" />
                  Saved details were restored from this device. Photos are not stored — please add them again in step 2.
                </p>
              )}

              <h2 ref={headRef} tabIndex={-1} className="fe-step-title">
                Step {step} of 4 — {STEP_LABELS[step - 1]}
              </h2>

              {Object.keys(errors).length > 0 && (
                <div className="fe-errors" role="alert">
                  <p className="fe-errors-title"><Icon name="alert" className="w-4 h-4" /> Please fix the following:</p>
                  <ul>{Object.values(errors).map((m) => <li key={m}>{m}</li>)}</ul>
                </div>
              )}

              {/* STEP 1 */}
              {step === 1 && (
                <div className="fe-step">
                  {pieces.map((p, i) => (
                    <fieldset key={p.id} className="fe-piece">
                      <legend className="fe-piece-legend">Piece {i + 1}</legend>
                      <div className="fe-piece-row">
                        <div className="fe-field fe-field--grow">
                          <label className="fe-label" htmlFor={`fe-type-${p.id}`}>Furniture type</label>
                          <FeSelect id={`fe-type-${p.id}`} value={p.type} options={PIECE_TYPES}
                            invalid={!!err(`piece-type-${p.id}`)} onChange={(t) => setPiece(p.id, { type: t })} />
                          {err(`piece-type-${p.id}`) && <p className="fe-field-err" id={`fe-type-${p.id}-err`}>{err(`piece-type-${p.id}`)}</p>}
                        </div>
                        <div className="fe-field">
                          <span className="fe-label">Quantity</span>
                          <div className="fe-stepper">
                            <button type="button" aria-label={`Decrease quantity for piece ${i + 1}`}
                              onClick={() => setPiece(p.id, { qty: Math.max(1, p.qty - 1) })} disabled={p.qty <= 1}>
                              <Icon name="minus" className="w-4 h-4" />
                            </button>
                            <span className="fe-qty">{p.qty}</span>
                            <button type="button" aria-label={`Increase quantity for piece ${i + 1}`}
                              onClick={() => setPiece(p.id, { qty: Math.min(20, p.qty + 1) })} disabled={p.qty >= 20}>
                              <Icon name="plus" className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <button type="button" className="fe-remove" aria-label={`Remove piece ${i + 1}`}
                          onClick={() => removePiece(p.id)} disabled={pieces.length === 1}>
                          <Icon name="trash" className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="fe-field">
                        <span className="fe-label">Condition (select all that apply)</span>
                        <div className="fe-chips" role="group" aria-label={`Condition for piece ${i + 1}`}>
                          {CONDITIONS.map((c) => (
                            <button key={c} type="button" aria-pressed={p.conditions.includes(c)}
                              className={`fe-chip ${p.conditions.includes(c) ? "fe-chip--on" : ""}`}
                              onClick={() => toggleCondition(p.id, c)}>
                              {p.conditions.includes(c) ? <Icon name="check" className="w-3.5 h-3.5" /> : <Icon name="plus" className="w-3.5 h-3.5" />}
                              {c}
                            </button>
                          ))}
                        </div>
                      </div>
                    </fieldset>
                  ))}
                  <button type="button" className="fe-btn-g fe-add" onClick={addPiece} disabled={pieces.length >= MAX_PIECES}>
                    <Icon name="plus" className="w-4 h-4" /> Add another piece
                  </button>
                  <p className="fe-hint">{pieces.length} of {MAX_PIECES} pieces used.</p>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="fe-step">
                  <div
                    className={`fe-drop ${photoErrors.length ? "fe-drop--err" : ""}`}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); const dt = e.dataTransfer; if (dt?.files?.length) onFiles({ target: { files: dt.files, value: "" } } as unknown as React.ChangeEvent<HTMLInputElement>); }}>
                    <Icon name="upload" className="w-8 h-8" />
                    <p className="fe-drop-title">Add up to {MAX_PHOTOS} photos</p>
                    <p className="fe-drop-sub">JPG, PNG or WebP · max 8 MB each · drag &amp; drop or browse</p>
                    <button type="button" className="fe-btn-p" onClick={() => fileRef.current?.click()}>
                      <Icon name="camera" className="w-4 h-4" /> Choose photos
                    </button>
                    <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple
                      className="fe-sr" onChange={onFiles} aria-label="Upload furniture photos" />
                  </div>

                  {photoErrors.length > 0 && (
                    <div className="fe-errors" role="alert">
                      <ul>{photoErrors.map((m) => <li key={m}>{m}</li>)}</ul>
                    </div>
                  )}

                  {photos.length > 0 && (
                    <ul className="fe-photos">
                      {photos.map((p) => (
                        <li key={p.id} className="fe-photo">
                          <img src={p.url} alt={`Preview of ${p.name}`} />
                          <div className="fe-photo-meta">
                            <p className="fe-photo-name">{p.name}</p>
                            <p className="fe-photo-size">{fmtSize(p.size)}</p>
                          </div>
                          <button type="button" className="fe-remove" aria-label={`Remove photo ${p.name}`} onClick={() => removePhoto(p.id)}>
                            <Icon name="trash" className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="fe-hint">{photos.length} of {MAX_PHOTOS} photos added. Photos stay on this device and are not saved after reload.</p>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="fe-step">
                  <fieldset className="fe-group">
                    <legend className="fe-label">Fabric</legend>
                    <div className="fe-radios">
                      {FABRIC_OPTIONS.map((o) => (
                        <label key={o.value} className={`fe-radio ${fabric === o.value ? "fe-radio--on" : ""}`}>
                          <input type="radio" name="fe-fabric" value={o.value} checked={fabric === o.value}
                            onChange={() => setFabric(o.value)} />
                          <span aria-hidden className="fe-radio-dot" />
                          <span>{o.label}</span>
                        </label>
                      ))}
                    </div>
                    {err("fabric") && <p className="fe-field-err">{err("fabric")}</p>}
                  </fieldset>

                  <fieldset className="fe-group">
                    <legend className="fe-label">How will the piece reach us?</legend>
                    <div className="fe-radios fe-radios--two">
                      <label className={`fe-radio ${collection === "dropoff" ? "fe-radio--on" : ""}`}>
                        <input type="radio" name="fe-collection" value="dropoff" checked={collection === "dropoff"}
                          onChange={() => setCollection("dropoff")} />
                        <span aria-hidden className="fe-radio-dot" />
                        <span>Drop-off at the workshop</span>
                      </label>
                      <label className={`fe-radio ${collection === "pickup" ? "fe-radio--on" : ""}`}>
                        <input type="radio" name="fe-collection" value="pickup" checked={collection === "pickup"}
                          onChange={() => setCollection("pickup")} />
                        <span aria-hidden className="fe-radio-dot" />
                        <span>Pickup from my address</span>
                      </label>
                    </div>
                    {err("collection") && <p className="fe-field-err">{err("collection")}</p>}
                  </fieldset>

                  {collection === "pickup" && (
                    <div className="fe-field fe-field--zip">
                      <label className="fe-label" htmlFor="fe-zip">ZIP code (5 digits)</label>
                      <input id="fe-zip" className="fe-input" inputMode="numeric" maxLength={5}
                        value={zip} placeholder="02382" aria-invalid={!!err("zip")}
                        aria-describedby={err("zip") ? "fe-zip-err" : undefined}
                        onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))} />
                      {err("zip") && <p className="fe-field-err" id="fe-zip-err">{err("zip")}</p>}
                    </div>
                  )}

                  <div className="fe-field">
                    <label className="fe-label" htmlFor="fe-notes">Additional notes</label>
                    <textarea id="fe-notes" className="fe-input fe-textarea" rows={4} maxLength={NOTES_MAX}
                      value={notes} aria-describedby="fe-notes-count"
                      placeholder="Anything we should know — dimensions, deadlines, fabric ideas…"
                      onChange={(e) => setNotes(e.target.value.slice(0, NOTES_MAX))} />
                    <p id="fe-notes-count" className={`fe-counter ${notes.length >= NOTES_MAX ? "fe-counter--max" : ""}`} aria-live="polite">
                      {notes.length} / {NOTES_MAX} characters
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 4 */}
              {step === 4 && (
                <div className="fe-step">
                  <div className="fe-grid-3">
                    <div className="fe-field">
                      <label className="fe-label" htmlFor="fe-name">Full name</label>
                      <input id="fe-name" className="fe-input" value={name} autoComplete="name"
                        aria-invalid={!!err("name")} aria-describedby={err("name") ? "fe-name-err" : undefined}
                        onChange={(e) => setName(e.target.value)} />
                      {err("name") && <p className="fe-field-err" id="fe-name-err">{err("name")}</p>}
                    </div>
                    <div className="fe-field">
                      <label className="fe-label" htmlFor="fe-email">Email</label>
                      <input id="fe-email" type="email" className="fe-input" value={email} autoComplete="email"
                        aria-invalid={!!err("email")} aria-describedby={err("email") ? "fe-email-err" : undefined}
                        onChange={(e) => setEmail(e.target.value)} />
                      {err("email") && <p className="fe-field-err" id="fe-email-err">{err("email")}</p>}
                    </div>
                    <div className="fe-field">
                      <label className="fe-label" htmlFor="fe-phone">US phone (10 digits)</label>
                      <input id="fe-phone" type="tel" className="fe-input" value={phone} autoComplete="tel"
                        aria-invalid={!!err("phone")} aria-describedby={err("phone") ? "fe-phone-err" : undefined}
                        onChange={(e) => setPhone(e.target.value)} />
                      {err("phone") && <p className="fe-field-err" id="fe-phone-err">{err("phone")}</p>}
                    </div>
                  </div>

                  <div className="fe-summary">
                    <h3 className="fe-summary-title">Your request summary</h3>
                    <dl className="fe-summary-list">
                      <div><dt>Furniture</dt><dd>
                        {pieces.map((p, i) => (
                          <span key={p.id} className="fe-sum-line">
                            {i + 1}. {p.type || "—"} × {p.qty}{p.conditions.length ? ` — ${p.conditions.join(", ")}` : ""}
                          </span>
                        ))}
                      </dd></div>
                      <div><dt>Photos</dt><dd>{photos.length ? photos.map((p) => `${p.name} (${fmtSize(p.size)})`).join(", ") : "None added (add again after reload)"}</dd></div>
                      <div><dt>Fabric</dt><dd>{FABRIC_OPTIONS.find((o) => o.value === fabric)?.label ?? "—"}</dd></div>
                      <div><dt>Collection</dt><dd>{collection === "pickup" ? `Pickup — ZIP ${zip || "—"}` : collection === "dropoff" ? "Drop-off at the workshop" : "—"}</dd></div>
                      <div><dt>Notes</dt><dd>{notes || "—"}</dd></div>
                      <div><dt>Contact</dt><dd>{name || "—"} · {email || "—"} · {phone || "—"}</dd></div>
                    </dl>
                  </div>
                </div>
              )}

              <div className="fe-nav">
                <button type="button" className="fe-btn-g" onClick={goBack} disabled={step === 1}>
                  <Icon name="left" className="w-4 h-4" /> Back
                </button>
                <button type="button" className="fe-btn-ghost" onClick={startOver}>
                  <Icon name="reset" className="w-4 h-4" /> Start over
                </button>
                {step < 4 ? (
                  <button type="button" className="fe-btn-p" onClick={goNext}>Next <Icon name="arrow" className="w-4 h-4" /></button>
                ) : (
                  <button type="button" className="fe-btn-p" onClick={submit}>Submit request <Icon name="check" className="w-4 h-4" /></button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <FaqSection />
    </>
  );
}

/* ------------------------------ styles ------------------------------ */

const CSS = `
:root{
  --fe-burgundy:#7A1F2B; --fe-burgundy-deep:#5E1620; --fe-walnut:#6B4A32;
  --fe-brass:#B98A3E; --fe-brass-soft:#D8B36A; --fe-linen:#FAF6EF; --fe-deep:#1D1714;
  --fe-bg:#241C18;
  --fe-serif:"Playfair Display",Georgia,"Times New Roman",serif;
  --fe-sans:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
}
.fe-inner{max-width:1200px;margin:0 auto;padding:0 20px;position:relative;z-index:2}
@media(min-width:640px){.fe-inner{padding:0 28px}}
@media(min-width:1024px){.fe-inner{padding:0 40px}}
.fe-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}

.fe-hero,.fe-section,.fe-faq-section{
  position:relative;overflow:hidden;color:var(--fe-linen);font-family:var(--fe-sans);
  background-color:var(--fe-bg);
  background-image:
    radial-gradient(ellipse 90% 70% at 70% 18%, rgba(185,138,62,.06), transparent 60%),
    radial-gradient(ellipse 70% 60% at 12% 88%, rgba(122,31,43,.12), transparent 65%),
    repeating-linear-gradient(45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    repeating-linear-gradient(-45deg, transparent 0 46px, rgba(0,0,0,.25) 46px 48px),
    radial-gradient(circle at 48px 48px, rgba(0,0,0,.5) 0 3px, rgba(255,255,255,.04) 4px, transparent 6px);
  background-size:auto,auto,auto,auto,96px 96px;
}
.fe-hero{padding:64px 0 40px}
@media(min-width:768px){.fe-hero{padding:84px 0 48px}}
.fe-section{padding:24px 0 80px}
@media(min-width:768px){.fe-section{padding:32px 0 104px}}
.fe-glow{position:absolute;border-radius:50%;filter:blur(120px);pointer-events:none;z-index:0}
.fe-glow--brass{top:-140px;right:-10%;width:440px;height:440px;background:rgba(185,138,62,.09)}

.fe-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 14px;font-size:12px;font-weight:600;
  letter-spacing:.26em;text-transform:uppercase;color:var(--fe-brass)}
.fe-eyebrow--center{justify-content:center}
.fe-stitch{height:1px;width:44px;flex:none;
  background-image:repeating-linear-gradient(90deg,var(--fe-brass) 0 5px,transparent 5px 10px)}
.fe-h1{margin:0;font-family:var(--fe-serif);font-weight:500;line-height:1.05;
  font-size:clamp(2.2rem,5vw,3.8rem);color:var(--fe-linen)}
.fe-h1 em{display:block;font-style:italic;color:var(--fe-brass-soft)}
.fe-h2{margin:0 0 14px;font-family:var(--fe-serif);font-weight:500;line-height:1.12;
  font-size:clamp(1.6rem,3.2vw,2.3rem);color:var(--fe-linen)}
.fe-hero-sub{margin:20px 0 0;max-width:60ch;font-size:16px;line-height:1.7;color:rgba(250,246,239,.75)}
.fe-head{text-align:center;max-width:760px;margin:0 auto 36px}

.fe-cta-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}
.fe-cta-row--center{justify-content:center}
.fe-btn-p,.fe-btn-g,.fe-btn-ghost{display:inline-flex;align-items:center;gap:8px;justify-content:center;
  min-height:48px;padding:0 22px;border-radius:10px;font-size:15px;font-weight:600;text-decoration:none;
  border:0;cursor:pointer;transition:transform .25s,box-shadow .25s,filter .25s,background .25s,border-color .25s,opacity .25s}
.fe-btn-p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--fe-linen);
  box-shadow:0 10px 26px -12px rgba(122,31,43,.9)}
.fe-btn-p:hover{transform:translateY(-2px);filter:brightness(1.12)}
.fe-btn-p:disabled{opacity:.45;cursor:not-allowed;transform:none;filter:none}
.fe-btn-g{border:1px solid rgba(185,138,62,.55);color:var(--fe-linen);background:transparent}
.fe-btn-g:hover{background:rgba(185,138,62,.12);border-color:var(--fe-brass);transform:translateY(-2px)}
.fe-btn-g:disabled{opacity:.4;cursor:not-allowed;transform:none}
.fe-btn-ghost{border:1px solid rgba(250,246,239,.3);color:rgba(250,246,239,.8);background:transparent}
.fe-btn-ghost:hover{background:rgba(250,246,239,.08);color:var(--fe-linen)}

/* form card */
.fe-form-wrap{max-width:860px}
.fe-card{padding:24px;border-radius:18px;background:rgba(29,23,20,.66);backdrop-filter:blur(8px);
  border:1px solid rgba(185,138,62,.25);box-shadow:0 26px 52px -18px rgba(0,0,0,.7)}
@media(min-width:768px){.fe-card{padding:32px}}

/* progress */
.fe-progress{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 22px;padding:0}
.fe-progress-item{min-width:0}
.fe-progress-btn{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;min-height:56px;
  padding:8px 4px;border:0;border-radius:12px;background:transparent;cursor:pointer;color:rgba(250,246,239,.6);
  transition:background .2s,color .2s}
.fe-progress-btn:disabled{cursor:default;opacity:.55}
.fe-progress-btn:not(:disabled):hover{background:rgba(185,138,62,.1)}
.fe-progress-btn:focus-visible{outline:2px solid var(--fe-brass);outline-offset:2px}
.fe-progress-dot{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-size:13px;font-weight:700;border:1px solid rgba(185,138,62,.4);background:rgba(29,23,20,.8);color:var(--fe-brass-soft)}
.fe-progress-label{font-size:12px;font-weight:600;letter-spacing:.04em;text-align:center;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.fe-progress--current .fe-progress-btn{color:var(--fe-linen)}
.fe-progress--current .fe-progress-dot{background:linear-gradient(160deg,#8A2433,#5E1620);border-color:var(--fe-brass);color:var(--fe-linen)}
.fe-progress--done .fe-progress-dot{background:rgba(185,138,62,.2);border-color:var(--fe-brass);color:var(--fe-brass-soft)}
.fe-progress--done .fe-progress-btn{color:var(--fe-brass-soft)}

/* notices & errors */
.fe-notice{display:flex;align-items:flex-start;gap:10px;margin:0 0 18px;padding:12px 14px;border-radius:10px;
  font-size:13px;line-height:1.55;color:rgba(250,246,239,.8);
  background:rgba(185,138,62,.1);border:1px dashed rgba(185,138,62,.5)}
.fe-errors{margin:0 0 18px;padding:12px 14px;border-radius:10px;background:rgba(122,31,43,.25);
  border:1px solid rgba(224,138,149,.5)}
.fe-errors ul{margin:6px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:4px}
.fe-errors li{font-size:13px;color:#ffd7db}
.fe-errors-title{display:flex;align-items:center;gap:8px;margin:0;font-size:13px;font-weight:700;color:#ffd7db}
.fe-step-title{margin:0 0 20px;font-family:var(--fe-serif);font-size:22px;font-weight:500;color:var(--fe-brass-soft)}
.fe-step-title:focus-visible{outline:2px solid var(--fe-brass);outline-offset:4px}

/* fields */
.fe-step{display:flex;flex-direction:column;gap:18px}
.fe-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.fe-field--grow{flex:1}
.fe-field--zip{max-width:220px}
.fe-label{font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--fe-brass)}
.fe-input{min-height:48px;padding:0 14px;border-radius:10px;font-size:15px;color:var(--fe-linen);
  background:rgba(29,23,20,.85);border:1px solid rgba(185,138,62,.4);transition:border-color .2s,box-shadow .2s}
.fe-input:hover{border-color:var(--fe-brass)}
.fe-input:focus-visible{outline:2px solid var(--fe-brass);outline-offset:2px}
.fe-input[aria-invalid="true"]{border-color:#e08a95;box-shadow:0 0 0 3px rgba(224,138,149,.18)}
.fe-textarea{padding:12px 14px;resize:vertical;min-height:110px;line-height:1.6}
.fe-field-err{margin:0;font-size:12px;color:#ffb9c0}
.fe-counter{margin:0;font-size:12px;color:rgba(250,246,239,.6);text-align:right}
.fe-counter--max{color:#ffb9c0}
.fe-hint{margin:0;font-size:12px;color:rgba(250,246,239,.55)}
.fe-grid-3{display:grid;gap:14px;grid-template-columns:1fr}
@media(min-width:768px){.fe-grid-3{grid-template-columns:repeat(3,1fr)}}

/* custom select */
.fe-sel{position:relative;z-index:1;min-width:0}
.fe-sel--open{z-index:60}
.fe-sel-trigger{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:0 14px;
  border-radius:10px;cursor:pointer;text-align:left;background:rgba(29,23,20,.85);
  border:1px solid rgba(185,138,62,.4);color:var(--fe-linen);font-size:15px;font-weight:500;
  transition:border-color .2s,box-shadow .2s}
.fe-sel-trigger:hover{border-color:var(--fe-brass)}
.fe-sel-trigger:focus-visible{outline:2px solid var(--fe-brass);outline-offset:2px}
.fe-sel--open .fe-sel-trigger{border-color:var(--fe-brass);box-shadow:0 0 0 3px rgba(185,138,62,.15)}
.fe-sel--invalid .fe-sel-trigger{border-color:#e08a95}
.fe-sel-value{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fe-sel-value--ph{color:rgba(250,246,239,.45)}
.fe-sel-chevron{flex:none;width:28px;height:28px;margin-right:-4px;border-radius:8px;display:flex;
  align-items:center;justify-content:center;color:var(--fe-brass-soft);background:rgba(185,138,62,.12);
  transition:transform .3s,background .2s}
.fe-sel-chevron--open{transform:rotate(180deg);background:rgba(185,138,62,.28)}
.fe-sel-list{position:absolute;top:calc(100% + 6px);left:0;right:0;z-index:60;margin:0;padding:6px;
  list-style:none;max-height:240px;overflow-y:auto;border-radius:12px;background:#1D1714;
  border:1px solid rgba(185,138,62,.45);box-shadow:0 24px 48px -16px rgba(0,0,0,.8);
  scrollbar-width:thin;scrollbar-color:var(--fe-walnut) #1D1714;animation:fe-pop .22s cubic-bezier(.22,.61,.36,1)}
.fe-sel-list::-webkit-scrollbar{width:8px}
.fe-sel-list::-webkit-scrollbar-thumb{background:var(--fe-walnut);border-radius:8px}
.fe-sel-list:focus-visible{outline:2px solid var(--fe-brass);outline-offset:2px}
@keyframes fe-pop{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
.fe-sel-opt{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;cursor:pointer;
  font-size:14px;color:rgba(250,246,239,.85);transition:background .15s,color .15s}
.fe-sel-opt--active{background:rgba(185,138,62,.14);color:var(--fe-linen)}
.fe-sel-opt--selected{color:var(--fe-brass-soft);font-weight:600}

/* pieces */
.fe-piece{margin:0;padding:18px;border-radius:14px;background:rgba(29,23,20,.5);
  border:1px solid rgba(185,138,62,.2);display:flex;flex-direction:column;gap:14px}
.fe-piece-legend{padding:0 6px;font-family:var(--fe-serif);font-size:15px;color:var(--fe-brass-soft)}
.fe-piece-row{display:grid;gap:12px;grid-template-columns:1fr;align-items:end}
@media(min-width:640px){.fe-piece-row{grid-template-columns:minmax(0,1fr) auto auto}}
.fe-stepper{display:inline-flex;align-items:center;gap:4px;border:1px solid rgba(185,138,62,.35);
  border-radius:10px;padding:4px;background:rgba(29,23,20,.7)}
.fe-stepper button{width:38px;height:38px;border:0;border-radius:8px;cursor:pointer;display:flex;
  align-items:center;justify-content:center;color:var(--fe-brass-soft);background:rgba(185,138,62,.12);
  transition:background .2s}
.fe-stepper button:hover:not(:disabled){background:rgba(185,138,62,.3)}
.fe-stepper button:disabled{opacity:.35;cursor:not-allowed}
.fe-qty{min-width:32px;text-align:center;font-size:15px;font-weight:600;color:var(--fe-linen)}
.fe-remove{width:42px;height:42px;border:1px solid rgba(122,31,43,.5);border-radius:10px;cursor:pointer;
  display:flex;align-items:center;justify-content:center;color:#e08a95;background:rgba(122,31,43,.18);
  transition:background .2s,color .2s}
.fe-remove:hover:not(:disabled){background:rgba(122,31,43,.45);color:var(--fe-linen)}
.fe-remove:disabled{opacity:.35;cursor:not-allowed}
.fe-chips{display:flex;flex-wrap:wrap;gap:8px}
.fe-chip{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 14px;border-radius:999px;
  font-size:13px;font-weight:600;cursor:pointer;color:rgba(250,246,239,.8);
  background:rgba(185,138,62,.08);border:1px solid rgba(185,138,62,.3);transition:background .2s,border-color .2s,color .2s}
.fe-chip:hover{background:rgba(185,138,62,.18)}
.fe-chip--on{background:rgba(122,31,43,.55);border-color:var(--fe-brass);color:var(--fe-linen)}
.fe-add{align-self:flex-start}

/* photos */
.fe-drop{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;
  padding:34px 22px;border-radius:16px;color:var(--fe-brass-soft);
  background:rgba(29,23,20,.5);border:2px dashed rgba(185,138,62,.5);transition:border-color .2s,background .2s}
.fe-drop:hover{border-color:var(--fe-brass);background:rgba(185,138,62,.06)}
.fe-drop--err{border-color:#e08a95}
.fe-drop-title{margin:0;font-family:var(--fe-serif);font-size:19px;color:var(--fe-linen)}
.fe-drop-sub{margin:0;font-size:13px;color:rgba(250,246,239,.6)}
.fe-photos{list-style:none;margin:0;padding:0;display:grid;gap:10px;grid-template-columns:1fr}
@media(min-width:640px){.fe-photos{grid-template-columns:repeat(2,1fr)}}
.fe-photo{display:flex;align-items:center;gap:12px;padding:10px;border-radius:12px;
  background:rgba(29,23,20,.55);border:1px solid rgba(185,138,62,.2)}
.fe-photo img{width:64px;height:64px;object-fit:cover;border-radius:8px;border:1px solid rgba(185,138,62,.4)}
.fe-photo-meta{flex:1;min-width:0}
.fe-photo-name{margin:0;font-size:13px;font-weight:600;color:var(--fe-linen);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fe-photo-size{margin:2px 0 0;font-size:12px;color:rgba(250,246,239,.6)}

/* radios */
.fe-group{margin:0;padding:0;border:0;display:flex;flex-direction:column;gap:10px}
.fe-radios{display:flex;flex-direction:column;gap:10px}
@media(min-width:768px){.fe-radios--two{flex-direction:row}.fe-radios--two .fe-radio{flex:1}}
.fe-radio{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:12px;cursor:pointer;
  background:rgba(29,23,20,.55);border:1px solid rgba(185,138,62,.25);font-size:14px;color:rgba(250,246,239,.85);
  transition:border-color .2s,background .2s}
.fe-radio:hover{border-color:var(--fe-brass)}
.fe-radio input{position:absolute;opacity:0;width:1px;height:1px}
.fe-radio-dot{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid rgba(185,138,62,.6);
  position:relative;transition:border-color .2s}
.fe-radio-dot::after{content:"";position:absolute;inset:4px;border-radius:50%;background:var(--fe-brass-soft);
  transform:scale(0);transition:transform .2s cubic-bezier(.22,.61,.36,1)}
.fe-radio input:checked + .fe-radio-dot{border-color:var(--fe-brass)}
.fe-radio input:checked + .fe-radio-dot::after{transform:scale(1)}
.fe-radio input:focus-visible + .fe-radio-dot{outline:2px solid var(--fe-brass);outline-offset:2px}
.fe-radio--on{border-color:var(--fe-brass);background:rgba(185,138,62,.1)}

/* summary */
.fe-summary{padding:18px;border-radius:14px;background:rgba(185,138,62,.06);border:1px solid rgba(185,138,62,.25)}
.fe-summary-title{margin:0 0 12px;font-family:var(--fe-serif);font-size:18px;color:var(--fe-brass-soft)}
.fe-summary-list{margin:0;display:flex;flex-direction:column;gap:10px}
.fe-summary-list div{display:grid;gap:4px;grid-template-columns:1fr;padding-bottom:10px;
  border-bottom:1px solid rgba(185,138,62,.18)}
@media(min-width:640px){.fe-summary-list div{grid-template-columns:130px 1fr;gap:12px}}
.fe-summary-list dt{font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--fe-brass)}
.fe-summary-list dd{margin:0;font-size:14px;line-height:1.6;color:rgba(250,246,239,.85);display:flex;flex-direction:column;gap:2px}
.fe-sum-line{display:block}

/* nav */
.fe-nav{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin-top:24px}

/* success */
.fe-success{display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;
  padding:48px 26px;border-radius:18px;background:rgba(29,23,20,.66);backdrop-filter:blur(8px);
  border:1px solid rgba(185,138,62,.4);box-shadow:0 26px 52px -18px rgba(0,0,0,.7)}
.fe-success-icon{width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  color:var(--fe-linen);background:linear-gradient(160deg,#8A2433,#5E1620);border:2px solid var(--fe-brass)}
.fe-success-text{margin:0;max-width:56ch;font-size:15px;line-height:1.7;color:rgba(250,246,239,.75)}

/* FAQ */
.fe-faq-section{padding:72px 0 96px;border-top:1px solid rgba(185,138,62,.14)}
.fe-faq{max-width:820px;margin:0 auto;display:flex;flex-direction:column;gap:10px}
.fe-faq-item{border-radius:12px;background:rgba(29,23,20,.6);border:1px solid rgba(185,138,62,.22);
  overflow:hidden;transition:border-color .25s}
.fe-faq-item--open{border-color:rgba(185,138,62,.5)}
.fe-faq-item h3{margin:0}
.fe-faq-btn{display:flex;align-items:center;justify-content:space-between;gap:14px;width:100%;
  min-height:56px;padding:14px 18px;border:0;background:transparent;cursor:pointer;text-align:left;
  font-size:15px;font-weight:600;color:var(--fe-linen);transition:background .2s}
.fe-faq-btn:hover{background:rgba(185,138,62,.08)}
.fe-faq-btn:focus-visible{outline:2px solid var(--fe-brass);outline-offset:-2px}
.fe-faq-chev{flex:none;color:var(--fe-brass-soft);transition:transform .3s cubic-bezier(.22,.61,.36,1)}
.fe-faq-chev--open{transform:rotate(180deg)}
.fe-faq-panel{max-height:0;overflow:hidden;transition:max-height .35s cubic-bezier(.22,.61,.36,1)}
.fe-faq-item--open .fe-faq-panel{max-height:320px}
.fe-faq-text{margin:0;padding:0 18px 18px;font-size:14px;line-height:1.7;color:rgba(250,246,239,.72)}

.fe-inner a:focus-visible,.fe-inner button:focus-visible,.fe-inner input:focus-visible{outline:2px solid var(--fe-brass);outline-offset:2px}
@media(prefers-reduced-motion:reduce){
  .fe-sel-list,.fe-faq-panel,.fe-faq-chev,.fe-radio-dot::after{transition:none;animation:none}
}
`;