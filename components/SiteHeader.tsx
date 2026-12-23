"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BUSINESS, ESTIMATE_HREF, FONT_URL, NAV, useOpenStatus } from "@/lib/site";

declare module "react" {
  interface StyleHTMLAttributes<T> { href?: string; precedence?: string }
  interface LinkHTMLAttributes<T> { precedence?: string }
}

function isActive(pathname: string, href: string): boolean {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return href === "/" ? clean === "/" : clean === href || clean.startsWith(`${href}/`);
}

function HeaderBadge({ showDetail = false }: { showDetail?: boolean }) {
  const status = useOpenStatus();
  const state = status === null ? "idle" : status.isOpen ? "open" : "closed";
  const pill =
    state === "open"
      ? "bg-[#4C8F5D]/20 text-[#8FD6A0] ring-[#4C8F5D]/50"
      : state === "closed"
        ? "bg-[#6B4A32]/30 text-[#D8B36A] ring-[#B98A3E]/40"
        : "bg-[#FAF6EF]/10 text-[#FAF6EF]/70 ring-transparent";
  const dot = state === "open" ? "sh-dot-open bg-[#6FCF87]" : state === "closed" ? "bg-[#B98A3E]" : "bg-[#FAF6EF]/50";
  return (
    <span className="inline-flex shrink-0 flex-nowrap items-center gap-2" title={status?.ariaLabel ?? "Checking shop hours"}>
      <span aria-label={status?.ariaLabel ?? "Checking shop hours"}
        className={`inline-flex min-h-[28px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 text-[12px] font-semibold ring-1 transition-colors duration-500 ${pill}`}>
        <span aria-hidden className={`h-2 w-2 rounded-full ${dot}`} />
        {status === null ? "Checking hours…" : status.pill}
      </span>
      {showDetail && status && (
        <span className="hidden whitespace-nowrap text-[11px] text-[#FAF6EF]/60 xl:inline">– {status.detail}</span>
      )}
    </span>
  );
}

const PhoneIcon = () => (
  <svg aria-hidden width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
  </svg>
);

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const trapTab = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return (
    <header className="sh-theme sticky top-0 z-40 border-b border-[#B98A3E]/20 bg-[#1D1714]/90 backdrop-blur-md">
      <style href="sh-header-css" precedence="medium">{CSS}</style>
      <link rel="stylesheet" precedence="default" href={FONT_URL} />

      {/* Balanced padding: not too tight, not too wide */}
      <div className="flex w-full flex-nowrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-10 xl:gap-5">
        <Link href="/" className="group min-w-0 shrink">
          <span className="sh-serif block text-base leading-tight text-[#FAF6EF] transition-colors group-hover:text-[#D8B36A] sm:text-lg lg:text-xl">
            Randolph&apos;s Upholstery &amp; Interiors
          </span>
          <span className="block text-[11px] tracking-wide text-[#FAF6EF]/60 sm:whitespace-nowrap">{BUSINESS.tagline}</span>
        </Link>

        <span className="hidden sm:inline-flex"><HeaderBadge showDetail /></span>

        <nav aria-label="Primary" className="ml-auto hidden flex-nowrap items-center gap-1 xl:flex 2xl:gap-2">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className={`group relative inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-3 text-[14px] transition-colors 2xl:px-4 ${active ? "text-[#D8B36A]" : "text-[#FAF6EF]/80 hover:text-[#FAF6EF]"}`}>
                {item.label}
                <span aria-hidden className={`absolute inset-x-3 bottom-1 h-px origin-left bg-[#B98A3E] transition-transform duration-300 2xl:inset-x-4 ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
              </Link>
            );
          })}
        </nav>

        <a href={BUSINESS.phoneHref}
          className="ml-auto hidden min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap text-[14px] font-semibold text-[#FAF6EF] transition-colors hover:text-[#D8B36A] xl:ml-2 2xl:inline-flex">
          <PhoneIcon />{BUSINESS.phone}
        </a>

        <Link href={ESTIMATE_HREF}
          className="sh-btn-p ml-auto hidden min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-lg px-5 text-[14px] font-semibold sm:inline-flex xl:ml-0">
          Free Estimate
        </Link>

        <button ref={btnRef} type="button" aria-expanded={open} aria-controls="sh-mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)}
          className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#B98A3E]/40 text-[#FAF6EF] transition-colors hover:bg-[#B98A3E]/10 sm:ml-1 xl:hidden">
          <span aria-hidden className="relative block h-3 w-5">
            <span className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-300 ${open ? "translate-y-[6px] rotate-45" : ""}`} />
            <span className={`absolute left-0 top-[6px] h-px w-full bg-current transition-opacity duration-200 ${open ? "opacity-0" : ""}`} />
            <span className={`absolute left-0 top-[12px] h-px w-full bg-current transition-transform duration-300 ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>

      {/* Animated mobile menu: max-height + opacity transition */}
      <div
        id="sh-mobile-menu"
        ref={panelRef}
        onKeyDown={trapTab}
        className={`xl:hidden overflow-hidden transition-all duration-300 ease-out ${
          open ? "max-h-[600px] opacity-100 border-t border-[#B98A3E]/20 bg-[#1D1714]/97" : "max-h-0 opacity-0 border-t-0 bg-transparent"
        }`}
      >
        <nav aria-label="Mobile" className="flex flex-col px-4 py-3 sm:px-6">
          <span className="py-2 sm:hidden"><HeaderBadge showDetail /></span>
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className={`flex min-h-[48px] items-center whitespace-nowrap border-b border-[#FAF6EF]/5 text-[15px] transition-colors last:border-0 ${active ? "text-[#D8B36A]" : "text-[#FAF6EF]/90 hover:text-[#D8B36A]"}`}>
                {item.label}
              </Link>
            );
          })}
          <div className="mt-3 flex flex-col gap-3 pb-2">
            <Link href={ESTIMATE_HREF} className="sh-btn-p flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-lg text-[15px] font-semibold">
              Get a Free Estimate
            </Link>
            <a href={BUSINESS.phoneHref} className="sh-btn-g flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[15px] font-semibold">
              <PhoneIcon />Call {BUSINESS.phone}
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}

const CSS = `
.sh-theme{
  --sh-burgundy:#7A1F2B; --sh-burgundy-deep:#5E1620; --sh-walnut:#6B4A32;
  --sh-brass:#B98A3E; --sh-brass-soft:#D8B36A; --sh-linen:#FAF6EF; --sh-deep:#1D1714;
  font-family:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif; color:var(--sh-linen);
}
.sh-serif{font-family:"Playfair Display",Georgia,"Times New Roman",serif}
.sh-theme ::selection{background:var(--sh-burgundy);color:var(--sh-linen)}
.sh-theme a:focus-visible,.sh-theme button:focus-visible{outline:2px solid var(--sh-brass);outline-offset:2px}
.sh-btn-p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--sh-linen);text-decoration:none;
  box-shadow:0 10px 26px -12px rgba(122,31,43,.9);transition:transform .25s,box-shadow .25s,filter .25s}
.sh-btn-p:hover{transform:translateY(-2px);filter:brightness(1.12);box-shadow:0 16px 34px -12px rgba(122,31,43,1)}
.sh-btn-p:active{transform:translateY(0)}
.sh-btn-g{border:1px solid rgba(185,138,62,.65);color:var(--sh-linen);text-decoration:none;transition:background .25s,border-color .25s,transform .25s}
.sh-btn-g:hover{background:rgba(185,138,62,.12);border-color:var(--sh-brass);transform:translateY(-2px)}
.sh-dot-open{animation:sh-pulse 2s ease-in-out infinite}
@keyframes sh-pulse{0%,100%{opacity:1}50%{opacity:.45}}
@media(prefers-reduced-motion:reduce){
  .sh-dot-open{animation:none}.sh-btn-p,.sh-btn-g{transition:none}
}
`;