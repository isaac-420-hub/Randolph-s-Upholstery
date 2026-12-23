"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BUSINESS, ESTIMATE_HREF, FONT_URL, NAV, useOpenStatus } from "@/lib/site";

declare module "react" {
  interface StyleHTMLAttributes<T> { href?: string; precedence?: string }
  interface LinkHTMLAttributes<T> { precedence?: string }
}

function FooterBadge() {
  const status = useOpenStatus();
  const state = status === null ? "idle" : status.isOpen ? "open" : "closed";
  const pill =
    state === "open"
      ? "bg-[#4C8F5D]/20 text-[#8FD6A0] ring-[#4C8F5D]/50"
      : state === "closed"
        ? "bg-[#6B4A32]/30 text-[#D8B36A] ring-[#B98A3E]/40"
        : "bg-[#FAF6EF]/10 text-[#FAF6EF]/70 ring-transparent";
  const dot = state === "open" ? "sf-dot-open bg-[#6FCF87]" : state === "closed" ? "bg-[#B98A3E]" : "bg-[#FAF6EF]/50";
  return (
    <span className="inline-flex flex-wrap items-center gap-2" title={status?.ariaLabel ?? "Checking shop hours"}>
      <span aria-label={status?.ariaLabel ?? "Checking shop hours"}
        className={`inline-flex min-h-[28px] items-center gap-2 rounded-full px-3 py-1 text-[12px] font-semibold ring-1 transition-colors duration-500 ${pill}`}>
        <span aria-hidden className={`h-2 w-2 rounded-full ${dot}`} />
        {status === null ? "Checking hours…" : status.pill}
      </span>
      {status && <span className="text-[11px] text-[#FAF6EF]/60">– {status.detail}</span>}
    </span>
  );
}

const PhoneIcon = () => (
  <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
  </svg>
);

const PinIcon = () => (
  <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

const EstimateIcon = () => (
  <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" />
    <path d="M9 13h6" />
    <path d="M9 17h6" />
  </svg>
);

export default function SiteFooter() {
  // FIX: new Date() moved into useEffect to avoid Next.js 16 prerender blocking
  const [year, setYear] = useState<number>(2026);
  useEffect(() => { setYear(new Date().getFullYear()); }, []);

  return (
    <>
      <footer className="sf-theme border-t border-[#B98A3E]/20 bg-[#16110E] pb-[calc(84px_+_env(safe-area-inset-bottom))] md:pb-0">
        <style href="sf-footer-css" precedence="medium">{CSS}</style>
        <link rel="stylesheet" precedence="default" href={FONT_URL} />

        <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-10">
          <div>
            <p className="sf-serif text-xl text-[#FAF6EF]">{BUSINESS.name}</p>
            <p className="mt-3 flex items-start gap-2 text-[14px] leading-relaxed text-[#FAF6EF]/70">
              <span className="mt-0.5 text-[#B98A3E]"><PinIcon /></span>
              <span>573 Washington Street<br />Whitman, MA 02382</span>
            </p>
            <p className="mt-3 text-[14px] text-[#FAF6EF]/70">
              <a className="transition-colors hover:text-[#D8B36A]" href={BUSINESS.phoneHref}>{BUSINESS.phone}</a>
              <span className="mx-2 text-[#B98A3E]/60">·</span>
              <a className="transition-colors hover:text-[#D8B36A]" href={BUSINESS.tollFreeHref}>{BUSINESS.tollFree}</a>
            </p>
            <p className="mt-1 text-[14px]">
              <a className="text-[#D8B36A] transition-colors hover:underline" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#B98A3E]">Explore</p>
            <ul className="mt-3 space-y-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-flex min-h-[36px] items-center text-[14px] text-[#FAF6EF]/70 transition-colors hover:text-[#D8B36A]">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={ESTIMATE_HREF} className="inline-flex min-h-[36px] items-center font-semibold text-[#D8B36A] transition-colors hover:underline">
                  Free Estimate
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#B98A3E]">Shop hours</p>
            <ul className="mt-3 space-y-1 text-[14px] text-[#FAF6EF]/70">
              <li>Tue–Fri · 10:00 am – 5:00 pm</li>
              <li>Sat · 10:00 am – 3:00 pm</li>
              <li>Sun &amp; Mon · Closed</li>
            </ul>
            <p className="mt-2 text-[12px] text-[#FAF6EF]/50">Hours [Confirm with client]</p>
            <div className="mt-3"><FooterBadge /></div>
            <a href={BUSINESS.directionsUrl} target="_blank" rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold text-[#FAF6EF]/80 transition-colors hover:text-[#D8B36A]">
              <PinIcon />Get directions
            </a>
          </div>

          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#B98A3E]">Start a project</p>
            <p className="mt-3 text-[14px] leading-relaxed text-[#FAF6EF]/70">
              Send photos of your piece and tell us what you have in mind — the shop
              will reply with a free estimate.
            </p>
            <Link href={ESTIMATE_HREF} className="sf-btn-p mt-4 flex min-h-[48px] items-center justify-center rounded-lg text-[15px] font-semibold">
              Get a Free Estimate
            </Link>
            <p className="mt-3 text-[12px] text-[#FAF6EF]/50">Pick-up and delivery priced by distance.</p>
          </div>
        </div>

        <div className="border-t border-[#FAF6EF]/10">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-4 py-5 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
            <p className="text-[13px] text-[#FAF6EF]/60">© {year} {BUSINESS.name}</p>
            <p className="max-w-[62ch] text-[13px] leading-relaxed text-[#FAF6EF]/70">
              Concept design prepared by [Our Agency]. Not the official Randolph&apos;s Upholstery &amp; Interiors website.
            </p>
          </div>
        </div>
      </footer>

      {/* Flow spacer */}
      <div aria-hidden className="h-[calc(72px_+_env(safe-area-inset-bottom))] md:hidden" />

      {/* Redesigned mobile bottom bar */}
      <nav aria-label="Quick actions"
        className="sf-theme fixed inset-x-0 bottom-0 z-40 border-t border-[#B98A3E]/30 bg-gradient-to-t from-[#1D1714] to-[#2A2422]/95 backdrop-blur-lg md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="grid grid-cols-3 gap-1 p-2">
          <a href={BUSINESS.phoneHref}
            className="sf-bar-btn flex flex-col items-center justify-center gap-1 rounded-lg py-2 text-[12px] font-semibold text-[#FAF6EF]/80 transition-all active:scale-95 active:bg-[#6B4A32]/30">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6B4A32]/20 text-[#D8B36A] transition-colors">
              <PhoneIcon />
            </span>
            <span>Call</span>
          </a>
          <Link href={ESTIMATE_HREF}
            className="sf-bar-cta flex flex-col items-center justify-center gap-1 rounded-lg py-2 text-[12px] font-semibold text-[#FAF6EF] transition-all active:scale-95">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF6EF]/15 text-[#FAF6EF]">
              <EstimateIcon />
            </span>
            <span>Free Estimate</span>
          </Link>
          <a href={BUSINESS.directionsUrl} target="_blank" rel="noopener noreferrer"
            className="sf-bar-btn flex flex-col items-center justify-center gap-1 rounded-lg py-2 text-[12px] font-semibold text-[#FAF6EF]/80 transition-all active:scale-95 active:bg-[#6B4A32]/30">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6B4A32]/20 text-[#D8B36A] transition-colors">
              <PinIcon />
            </span>
            <span>Directions</span>
          </a>
        </div>
      </nav>
    </>
  );
}

const CSS = `
.sf-theme{
  --sf-burgundy:#7A1F2B; --sf-burgundy-deep:#5E1620; --sf-walnut:#6B4A32;
  --sf-brass:#B98A3E; --sf-brass-soft:#D8B36A; --sf-linen:#FAF6EF; --sf-deep:#1D1714;
  font-family:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif; color:var(--sf-linen);
}
.sf-serif{font-family:"Playfair Display",Georgia,"Times New Roman",serif}
.sf-theme ::selection{background:var(--sf-burgundy);color:var(--sf-linen)}
.sf-theme a:focus-visible{outline:2px solid var(--sf-brass);outline-offset:2px}
.sf-btn-p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--sf-linen);text-decoration:none;
  box-shadow:0 10px 26px -12px rgba(122,31,43,.9);transition:transform .25s,box-shadow .25s,filter .25s}
.sf-btn-p:hover{transform:translateY(-2px);filter:brightness(1.12);box-shadow:0 16px 34px -12px rgba(122,31,43,1)}
.sf-btn-p:active{transform:translateY(0)}
.sf-dot-open{animation:sf-pulse 2s ease-in-out infinite}
@keyframes sf-pulse{0%,100%{opacity:1}50%{opacity:.45}}

/* Mobile bar buttons */
.sf-bar-btn{background:rgba(250,246,239,.03);border:1px solid rgba(185,138,62,.15)}
.sf-bar-btn:active{background:rgba(107,74,50,.3)}
.sf-bar-cta{background:linear-gradient(135deg,#7A1F2B,#5E1620);box-shadow:0 4px 12px rgba(122,31,43,.4)}
.sf-bar-cta:active{box-shadow:0 2px 6px rgba(122,31,43,.3)}

@media(prefers-reduced-motion:reduce){
  .sf-dot-open{animation:none}.sf-btn-p{transition:none}
  .sf-bar-btn,.sf-bar-cta{transition:none}
}
`;