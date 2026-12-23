"use client";

/**
 * Randolph's Upholstery & Interiors — Home Hero (single self-contained component).
 * Mount:  app/page.tsx →  import RandolphsHero from "@/components/RandolphsHero";
 *                         export default function Home(){ return <RandolphsHero />; }
 * No navbar, no external CSS file: all styles, data and the before/after slider
 * live in this one file. All images served from /public — no external URLs.
 */

import Link from "next/link";
import { useState } from "react";

declare module "react" {
  interface StyleHTMLAttributes<T> { href?: string; precedence?: string }
  interface LinkHTMLAttributes<T> { precedence?: string }
}

/* ------------------------------ business data ------------------------------ */

const BUSINESS = {
  name: "Randolph's Upholstery & Interiors",
  address: "573 Washington Street, Whitman, MA 02382",
  trust: ["Master Upholsterer", "In the trade since 1973", "Whitman, MA"],
};

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap";

/* All images MUST start with "/" so they resolve to /public on the Next dev/prod server */
const IMG_ARCH = "/images/Home/home-hero.webp";
const IMG_BEFORE = "/images/Home/befor-home.webp";
const IMG_AFTER = "/images/Home/after-home.webp";

const SWATCHES = [
  { name: "Burgundy velvet", cls: "rh-sw1 rh-tex-velvet" },
  { name: "Walnut brocade", cls: "rh-sw2 rh-tex-brocade" },
  { name: "Brass chenille", cls: "rh-sw3 rh-tex-chenille" },
  { name: "Natural linen", cls: "rh-sw4 rh-tex-linen" },
];

/* ------------------------- before/after slider (6d) ------------------------- */

function BeforeAfter() {
  const [pos, setPos] = useState(56);
  return (
    <figure className="rh-ba">
      <div className="rh-ba-frame">
        <img className="rh-ba-img" src={IMG_BEFORE} loading="lazy" decoding="async"
          alt="Sample before photo: a plain stripped wooden chair awaiting upholstery" />
        <div className="rh-ba-after" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img className="rh-ba-img" src={IMG_AFTER} loading="lazy" decoding="async"
            alt="Sample after photo: a fully upholstered accent chair in warm fabric" />
        </div>
        <div aria-hidden className="rh-ba-line" style={{ left: `${pos}%` }}>
          <span className="rh-ba-knob"><i /><i /></span>
        </div>
        <span className="rh-ba-label rh-ba-label--b">Before</span>
        <span className="rh-ba-label rh-ba-label--a">After</span>
        <input
          className="rh-ba-range" type="range" min={0} max={100} step={0.5} value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Reveal before and after upholstery sample"
        />
      </div>
      <figcaption className="rh-ba-cap">Sample photo – real before/after photos from client</figcaption>
    </figure>
  );
}

/* --------------------------------- styles --------------------------------- */

const CSS = `
.rh-root{
  --rh-burgundy:#7A1F2B; --rh-burgundy-deep:#5E1620; --rh-walnut:#6B4A32;
  --rh-brass:#B98A3E; --rh-brass-soft:#D8B36A; --rh-linen:#FAF6EF;
  --rh-espresso:#2A2422; --rh-deep:#1D1714;
  --rh-serif:"Playfair Display",Georgia,"Times New Roman",serif;
  --rh-sans:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
  position:relative; overflow:hidden; isolation:isolate;
  font-family:var(--rh-sans); color:var(--rh-linen);
  background-color:#241C18;
  background-image:
    radial-gradient(ellipse 90% 70% at 70% 18%, rgba(185,138,62,.09), transparent 60%),
    radial-gradient(ellipse 70% 60% at 12% 88%, rgba(122,31,43,.17), transparent 65%),
    repeating-linear-gradient(45deg, transparent 0 46px, rgba(0,0,0,.28) 46px 48px),
    repeating-linear-gradient(-45deg, transparent 0 46px, rgba(0,0,0,.28) 46px 48px),
    radial-gradient(circle at 48px 48px, rgba(0,0,0,.55) 0 3px, rgba(255,255,255,.05) 4px, transparent 6px);
  background-size:auto,auto,auto,auto,96px 96px;
  scrollbar-color:var(--rh-walnut) var(--rh-deep); scrollbar-width:thin;
}
.rh-root ::selection{background:var(--rh-burgundy);color:var(--rh-linen)}
.rh-root ::-webkit-scrollbar{width:10px;height:10px}
.rh-root ::-webkit-scrollbar-track{background:var(--rh-deep)}
.rh-root ::-webkit-scrollbar-thumb{background:var(--rh-walnut);border-radius:8px;border:2px solid var(--rh-deep)}
.rh-root ::-webkit-scrollbar-thumb:hover{background:var(--rh-brass)}
.rh-root a:focus-visible,.rh-root input:focus-visible{outline:2px solid var(--rh-brass);outline-offset:2px}

.rh-grain{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:.05;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
.rh-glow{position:absolute;border-radius:50%;filter:blur(120px);pointer-events:none;z-index:0}
.rh-glow--brass{top:-140px;right:-10%;width:440px;height:440px;background:rgba(185,138,62,.10)}
.rh-glow--wine{bottom:-22%;left:-8%;width:400px;height:400px;background:rgba(122,31,43,.20)}

.rh-grid{position:relative;z-index:2;max-width:1400px;margin:0 auto;padding:56px 20px 96px;
  display:grid;gap:64px;align-items:center}
@media(min-width:640px){.rh-grid{padding-left:24px;padding-right:24px}}
@media(min-width:1024px){.rh-grid{grid-template-columns:1.05fr .95fr;gap:48px;padding:56px 64px 96px}}

.rh-eyebrow{display:flex;align-items:center;gap:16px;margin:0;font-size:13px;font-weight:600;
  letter-spacing:.28em;text-transform:uppercase;color:var(--rh-brass)}
.rh-stitch{height:1px;width:56px;flex:none;
  background-image:repeating-linear-gradient(90deg,var(--rh-brass) 0 6px,transparent 6px 11px)}
.rh-h1{margin:24px 0 0;font-family:var(--rh-serif);font-weight:500;
  font-size:clamp(2.6rem,6vw,4.7rem);line-height:1.04;color:var(--rh-linen)}
.rh-h1 em{display:block;font-style:italic;color:var(--rh-brass-soft)}
.rh-sub{margin:24px 0 0;max-width:46ch;font-size:17px;line-height:1.65;color:rgba(250,246,239,.75)}
.rh-ctas{margin-top:36px;display:flex;flex-wrap:wrap;gap:16px}
.rh-btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 28px;
  border-radius:10px;font-size:16px;font-weight:600;text-decoration:none;
  transition:transform .25s,box-shadow .25s,filter .25s,background .25s,border-color .25s}
.rh-btn--p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--rh-linen);
  box-shadow:0 10px 26px -12px rgba(122,31,43,.9)}
.rh-btn--p:hover{transform:translateY(-2px);filter:brightness(1.12);box-shadow:0 16px 34px -12px rgba(122,31,43,1)}
.rh-btn--g{border:1px solid rgba(185,138,62,.65);color:var(--rh-linen)}
.rh-btn--g:hover{background:rgba(185,138,62,.12);border-color:var(--rh-brass);transform:translateY(-2px)}
.rh-btn:active{transform:translateY(0)}

.rh-swrow{margin-top:40px;display:flex;align-items:center;gap:20px}
.rh-swlink{display:flex;align-items:flex-end;text-decoration:none}
.rh-swatch{position:relative;width:56px;height:56px;margin-left:-8px;border-radius:4px;
  box-shadow:0 12px 22px -10px rgba(0,0,0,.7);transition:transform .3s,box-shadow .3s}
.rh-swatch:first-child{margin-left:0}
@media(min-width:640px){.rh-swatch{width:64px;height:64px}}
.rh-swatch::after{content:"";position:absolute;inset:4px;border:1px dashed rgba(250,246,239,.45);border-radius:2px}
.rh-swlink:hover .rh-swatch{transform:rotate(0deg) translateY(-5px) scale(1.06);z-index:2;
  box-shadow:0 18px 30px -12px rgba(0,0,0,.85)}
.rh-sw1{transform:rotate(-6deg)} .rh-sw2{transform:rotate(-2deg)}
.rh-sw3{transform:rotate(3deg)}  .rh-sw4{transform:rotate(6deg)}
.rh-tex-velvet{background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.18),transparent 45%),
  linear-gradient(135deg,#8A2433,#5E1620 60%,#7A1F2B)}
.rh-tex-brocade{background:repeating-linear-gradient(45deg,#6B4A32 0 5px,#57392A 5px 10px)}
.rh-tex-chenille{background:repeating-linear-gradient(0deg,#B98A3E 0 3px,#9C722C 3px 6px)}
.rh-tex-linen{background:repeating-linear-gradient(90deg,#FAF6EF 0 2px,#ECE2CF 2px 4px),
  repeating-linear-gradient(0deg,transparent 0 2px,rgba(0,0,0,.05) 2px 4px)}
.rh-tex-linen::after{border-color:rgba(107,74,50,.5)}
.rh-swnote{margin:0;border-left:1px solid rgba(185,138,62,.4);padding-left:16px;
  font-size:14px;line-height:1.35;color:rgba(250,246,239,.7)}

.rh-visual{position:relative;z-index:2;width:100%;max-width:520px;margin:0 auto 56px}
@media(min-width:1024px){.rh-visual{margin-bottom:0}}
.rh-ring{position:absolute;inset:-16px;border:1px solid rgba(185,138,62,.45);
  border-radius:999px 999px 26px 26px;pointer-events:none}
.rh-tick{position:absolute;top:16%;height:62%;width:8px;display:none;
  background-image:repeating-linear-gradient(to bottom,rgba(185,138,62,.55) 0 1px,transparent 1px 12px)}
@media(min-width:1024px){.rh-tick{display:block}}
.rh-tick--l{left:-32px}.rh-tick--r{right:-32px}
.rh-arch{position:relative;aspect-ratio:4/5;overflow:hidden;border-radius:999px 999px 22px 22px;
  box-shadow:0 30px 60px -20px rgba(0,0,0,.75),inset 0 0 0 1px rgba(185,138,62,.3)}
.rh-arch-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  transition:transform 1.6s cubic-bezier(.22,.61,.36,1);background:#2A2422}
.rh-arch:hover .rh-arch-img{transform:scale(1.04)}
.rh-shade{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(to top,rgba(29,23,20,.7),transparent 45%,rgba(29,23,20,.2))}
.rh-sample{position:absolute;right:12px;bottom:12px;margin:0;background:rgba(29,23,20,.8);
  padding:4px 8px;border-radius:6px;font-size:12px;color:rgba(250,246,239,.8)}
.rh-years{position:absolute;top:-18px;right:0;z-index:5;display:flex;align-items:center;gap:12px;
  padding:12px 16px;border-radius:12px;background:rgba(29,23,20,.82);
  border:1px solid rgba(185,138,62,.35);backdrop-filter:blur(8px);
  box-shadow:0 18px 34px -14px rgba(0,0,0,.7)}
@media(min-width:1024px){.rh-years{right:-32px}}
.rh-years p{margin:0;font-size:14px;font-weight:600;line-height:1.2}

.rh-ba{position:absolute;left:-4px;bottom:-44px;z-index:6;width:168px;margin:0;padding:8px;
  border-radius:12px;background:rgba(29,23,20,.82);border:1px solid rgba(185,138,62,.35);
  backdrop-filter:blur(8px);box-shadow:0 24px 44px -16px rgba(0,0,0,.8)}
@media(min-width:640px){.rh-ba{left:-40px;width:196px}}
.rh-ba-frame{position:relative;aspect-ratio:4/5;overflow:hidden;border-radius:8px;background:#2A2422}
.rh-ba-frame:focus-within{box-shadow:0 0 0 2px var(--rh-brass)}
.rh-ba-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.rh-ba-after{position:absolute;inset:0}
.rh-ba-line{position:absolute;top:0;bottom:0;width:1px;background:rgba(250,246,239,.9);z-index:3;pointer-events:none}
.rh-ba-knob{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:32px;height:32px;
  border-radius:50%;background:var(--rh-brass);display:flex;align-items:center;justify-content:center;gap:3px;
  box-shadow:0 6px 14px rgba(0,0,0,.5),0 0 0 2px rgba(250,246,239,.7);transition:transform .15s}
.rh-ba:hover .rh-ba-knob{transform:translate(-50%,-50%) scale(1.08)}
.rh-ba-knob i{display:block;width:1px;height:12px;background:rgba(29,23,20,.8)}
.rh-ba-label{position:absolute;bottom:8px;z-index:3;background:rgba(29,23,20,.8);padding:2px 8px;
  border-radius:4px;font-size:12px;font-weight:500;color:var(--rh-linen);pointer-events:none}
.rh-ba-label--b{left:8px}.rh-ba-label--a{right:8px}
.rh-ba-range{position:absolute;inset:0;z-index:4;width:100%;height:100%;margin:0;opacity:0;
  cursor:ew-resize;-webkit-appearance:none;appearance:none;background:transparent}
.rh-ba-range::-webkit-slider-thumb{-webkit-appearance:none;width:44px;height:220px}
.rh-ba-range::-moz-range-thumb{width:44px;height:220px;border:0;background:transparent}
.rh-ba-cap{margin:0;padding:8px 4px 2px;font-size:12px;line-height:1.35;color:rgba(250,246,239,.6)}

.rh-vertical{position:absolute;left:16px;top:50%;z-index:2;display:none;margin:0;
  transform:rotate(180deg) translateY(50%);writing-mode:vertical-rl;
  font-size:12px;letter-spacing:.4em;color:rgba(185,138,62,.7)}
@media(min-width:1280px){.rh-vertical{display:block}}

.rh-strip{position:relative;z-index:2;border-top:1px solid rgba(185,138,62,.25);background:rgba(29,23,20,.6)}
.rh-strip-in{max-width:1400px;margin:0 auto;padding:16px 20px;display:flex;flex-wrap:wrap;
  align-items:center;justify-content:center;gap:8px 24px}
@media(min-width:1024px){.rh-strip-in{justify-content:space-between;padding:16px 40px}}
.rh-addr{display:flex;align-items:center;gap:8px;margin:0;font-size:12px;color:rgba(185,138,62,.85)}
.rh-trust{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 16px;margin:0;
  font-size:13px;letter-spacing:.14em;color:rgba(250,246,239,.85)}
.rh-trust-item{display:flex;align-items:center;gap:16px}
.rh-diamond{color:var(--rh-brass)}
.rh-hours{margin:0;font-size:12px;color:rgba(250,246,239,.55)}

.rh-fade{opacity:0;transform:translateY(18px);animation:rh-fade-up .7s cubic-bezier(.22,.61,.36,1) forwards}
@keyframes rh-fade-up{to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){
  .rh-fade{animation:none;opacity:1;transform:none}
  .rh-arch-img,.rh-swatch,.rh-btn,.rh-ba-knob{transition:none}
}
`;

/* -------------------------------- component -------------------------------- */

export default function RandolphsHero() {
  return (
    <section className="rh-root" aria-label="Randolph's Upholstery and Interiors introduction">
      <style href="rh-hero-css" precedence="medium">{CSS}</style>
      <link rel="stylesheet" precedence="default" href={FONT_URL} />

      <div aria-hidden className="rh-glow rh-glow--brass" />
      <div aria-hidden className="rh-glow rh-glow--wine" />
      <div aria-hidden className="rh-grain" />
      <p aria-hidden className="rh-vertical">WHITMAN · MASSACHUSETTS</p>

      <div className="rh-grid">
        <div>
          <p className="rh-eyebrow rh-fade" style={{ animationDelay: "0.05s" }}>
            <span aria-hidden className="rh-stitch" />
            Est. 1973 · Family Workshop
            <span aria-hidden className="rh-stitch" />
          </p>

          <h1 className="rh-h1 rh-fade" style={{ animationDelay: "0.15s" }}>
            Give Your Furniture a <em>Second Life</em>
          </h1>

          <p className="rh-sub rh-fade" style={{ animationDelay: "0.25s" }}>
            Professional furniture upholstery and antique restoration — reupholstery,
            custom pieces and draperies, crafted by hand in Whitman, Massachusetts
            since 1973.
          </p>

          <div className="rh-ctas rh-fade" style={{ animationDelay: "0.35s" }}>
            <Link href="/free-estimate" className="rh-btn rh-btn--p">Get a Free Estimate</Link>
            <Link href="/gallery" className="rh-btn rh-btn--g">See Our Work</Link>
          </div>

          <div className="rh-swrow rh-fade" style={{ animationDelay: "0.45s" }}>
            <Link href="/fabrics" className="rh-swlink" aria-label="Browse fabrics for every style">
              {SWATCHES.map((s) => (
                <span key={s.name} title={s.name} className={`rh-swatch ${s.cls}`} />
              ))}
            </Link>
            <p className="rh-swnote">A fabric for<br />every style</p>
          </div>
        </div>

        <div className="rh-visual rh-fade" style={{ animationDelay: "0.3s" }}>
          <div aria-hidden className="rh-ring" />
          <div aria-hidden className="rh-tick rh-tick--l" />
          <div aria-hidden className="rh-tick rh-tick--r" />

          <div className="rh-arch">
            <img
              className="rh-arch-img" src={IMG_ARCH} decoding="async"
              alt="Sample photo: a warmly lit restored leather armchair beside a brass floor lamp in a workshop-toned room"
            />
            <div aria-hidden className="rh-shade" />
            <p className="rh-sample">Sample photo – real project photos from client</p>
          </div>

          <div className="rh-years">
            <svg aria-hidden width="34" height="34" viewBox="0 0 40 40" fill="none" stroke="#B98A3E" strokeWidth="1.4">
              <path d="M20 3 33 10v14L20 37 7 24V10Z" />
              <path d="M20 8 29 13v10L20 32 11 23V13Z" opacity=".65" />
            </svg>
            <p>50+ Years<br />of Craft</p>
          </div>

          <BeforeAfter />
        </div>
      </div>

      <div className="rh-strip">
        <div className="rh-strip-in">
          <p className="rh-addr">
            <svg aria-hidden width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            {BUSINESS.address}
          </p>
          <p className="rh-trust">
            {BUSINESS.trust.map((t, i) => (
              <span key={t} className="rh-trust-item">
                {i > 0 && <span aria-hidden className="rh-diamond">◆</span>}
                {t}
              </span>
            ))}
          </p>
          <p className="rh-hours" title="Hours [Confirm with client]">Tue–Fri 10–5 · Sat 10–3</p>
        </div>
      </div>
    </section>
  );
}