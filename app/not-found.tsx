import Link from "next/link";


export default function NotFound() {
  return (
    <>
      <style>{`
        .nf-root{
          --nf-burgundy:#7A1F2B; --nf-burgundy-deep:#5E1620; --nf-walnut:#6B4A32;
          --nf-brass:#B98A3E; --nf-brass-soft:#D8B36A; --nf-linen:#FAF6EF;
          --nf-espresso:#2A2422; --nf-deep:#1D1714; --nf-bg:#241C18;
          --nf-serif:"Playfair Display",Georgia,"Times New Roman",serif;
          --nf-sans:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
          position:relative;min-height:calc(100vh - 72px);overflow:hidden;isolation:isolate;
          font-family:var(--nf-sans);color:var(--nf-linen);
          background-color:var(--nf-bg);
          background-image:
            radial-gradient(ellipse 90% 70% at 70% 18%, rgba(185,138,62,.09), transparent 60%),
            radial-gradient(ellipse 70% 60% at 12% 88%, rgba(122,31,43,.17), transparent 65%),
            repeating-linear-gradient(45deg, transparent 0 46px, rgba(0,0,0,.28) 46px 48px),
            repeating-linear-gradient(-45deg, transparent 0 46px, rgba(0,0,0,.28) 46px 48px),
            radial-gradient(circle at 48px 48px, rgba(0,0,0,.55) 0 3px, rgba(255,255,255,.05) 4px, transparent 6px);
          background-size:auto,auto,auto,auto,96px 96px;
          display:flex;align-items:center;justify-content:center;
          padding:56px 20px;
        }
        .nf-root ::selection{background:var(--nf-burgundy);color:var(--nf-linen)}

        .nf-glow{position:absolute;border-radius:50%;filter:blur(120px);pointer-events:none;z-index:0}
        .nf-glow--brass{top:-140px;right:-10%;width:440px;height:440px;background:rgba(185,138,62,.10)}
        .nf-glow--wine{bottom:-22%;left:-8%;width:400px;height:400px;background:rgba(122,31,43,.20)}
        .nf-grain{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:.05;
          background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}

        .nf-inner{position:relative;z-index:2;max-width:820px;width:100%;text-align:center;
          display:flex;flex-direction:column;align-items:center;gap:24px;
          animation:nf-fade-up .8s cubic-bezier(.22,.61,.36,1) both}
        @keyframes nf-fade-up{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}

        .nf-visual{position:relative;width:min(420px,90vw);aspect-ratio:1/1}
        .nf-button{position:absolute;inset:15%;width:70%;height:70%;border-radius:50%;
          background:radial-gradient(circle at 30% 25%, rgba(255,255,255,.12), transparent 50%),
            linear-gradient(135deg, #8A2433 0%, #5E1620 60%, #7A1F2B 100%);
          box-shadow:
            0 26px 60px -16px rgba(0,0,0,.8),
            inset 0 0 0 1px rgba(185,138,62,.35),
            inset 0 -10px 30px rgba(0,0,0,.4),
            inset 0 12px 30px rgba(255,255,255,.08);
          display:flex;align-items:center;justify-content:center;
          animation:nf-float 6s ease-in-out infinite}
        @keyframes nf-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        .nf-number{font-family:var(--nf-serif);font-weight:500;
          font-size:clamp(4.5rem,14vw,7.5rem);line-height:1;letter-spacing:-.02em;
          color:var(--nf-linen);
          text-shadow:0 4px 20px rgba(0,0,0,.5)}
        .nf-number em{font-style:italic;color:var(--nf-brass-soft);display:inline-block;
          transform:rotate(-6deg);transform-origin:center}
        .nf-diamond{position:absolute;width:18px;height:18px;background:var(--nf-brass);
          transform:rotate(45deg);opacity:.85;box-shadow:0 0 12px rgba(185,138,62,.5)}
        .nf-diamond--1{top:8%;left:14%}
        .nf-diamond--2{top:22%;right:10%;width:14px;height:14px;opacity:.6}
        .nf-diamond--3{bottom:18%;left:10%;width:12px;height:12px;opacity:.5}
        .nf-diamond--4{bottom:10%;right:18%;width:20px;height:20px}

        .nf-stitch{position:absolute;background-image:repeating-linear-gradient(90deg,var(--nf-brass) 0 6px,transparent 6px 11px);
          height:1px;width:80px;opacity:.6}
        .nf-stitch--tl{top:18%;left:-20px;transform:rotate(-30deg)}
        .nf-stitch--tr{top:18%;right:-20px;transform:rotate(30deg)}
        .nf-stitch--bl{bottom:18%;left:-20px;transform:rotate(30deg)}
        .nf-stitch--br{bottom:18%;right:-20px;transform:rotate(-30deg)}

        .nf-thread{position:absolute;width:2px;height:60px;
          background:linear-gradient(to bottom, var(--nf-brass), transparent);
          opacity:.7}
        .nf-thread--1{top:-40px;left:50%;transform:rotate(12deg)}
        .nf-thread--2{bottom:-30px;right:25%;height:40px;transform:rotate(-20deg);opacity:.5}

        .nf-eyebrow{display:flex;align-items:center;gap:12px;margin:0;
          font-size:12px;font-weight:600;letter-spacing:.26em;text-transform:uppercase;color:var(--nf-brass)}
        .nf-eyebrow-line{height:1px;width:44px;background-image:repeating-linear-gradient(90deg,var(--nf-brass) 0 5px,transparent 5px 10px)}

        .nf-h1{margin:0;font-family:var(--nf-serif);font-weight:500;
          font-size:clamp(1.8rem,4vw,2.6rem);line-height:1.2;color:var(--nf-linen);max-width:24ch}
        .nf-h1 em{display:block;font-style:italic;color:var(--nf-brass-soft);margin-top:6px}

        .nf-sub{margin:0;max-width:52ch;font-size:15px;line-height:1.7;color:rgba(250,246,239,.72)}

        .nf-cta-row{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:8px}
        .nf-btn{display:inline-flex;align-items:center;gap:8px;justify-content:center;
          min-height:48px;padding:0 22px;border-radius:10px;font-size:15px;font-weight:600;
          text-decoration:none;cursor:pointer;
          transition:transform .25s,box-shadow .25s,filter .25s,background .25s,border-color .25s}
        .nf-btn--p{background:linear-gradient(160deg,#8A2433,#7A1F2B 55%,#5E1620);color:var(--nf-linen);
          box-shadow:0 10px 26px -12px rgba(122,31,43,.9);border:0}
        .nf-btn--p:hover{transform:translateY(-2px);filter:brightness(1.12);box-shadow:0 16px 34px -12px rgba(122,31,43,1)}
        .nf-btn--g{border:1px solid rgba(185,138,62,.55);color:var(--nf-linen);background:transparent}
        .nf-btn--g:hover{background:rgba(185,138,62,.12);border-color:var(--nf-brass);transform:translateY(-2px)}
        .nf-btn:active{transform:translateY(0)}

        .nf-divider{display:flex;align-items:center;gap:14px;margin-top:8px;color:rgba(250,246,239,.45);
          font-size:13px;letter-spacing:.1em;text-transform:uppercase}
        .nf-divider-line{flex:1;max-width:60px;height:1px;background:rgba(185,138,62,.3)}
        .nf-divider-diamond{color:var(--nf-brass);font-size:10px}

        .nf-links{display:flex;flex-wrap:wrap;gap:24px;justify-content:center;font-size:14px;
          color:rgba(250,246,239,.7)}
        .nf-link{display:inline-flex;align-items:center;gap:8px;color:var(--nf-brass-soft);
          text-decoration:none;transition:color .2s,gap .2s}
        .nf-link:hover{color:var(--nf-linen);gap:10px}
        .nf-link svg{flex:none}

        .nf-phone{display:inline-flex;align-items:center;gap:10px;margin-top:6px;
          padding:10px 18px;border-radius:999px;
          background:rgba(29,23,20,.6);border:1px solid rgba(185,138,62,.3);
          backdrop-filter:blur(8px);
          font-family:var(--nf-serif);font-size:17px;font-weight:500;color:var(--nf-brass-soft);
          text-decoration:none;transition:border-color .2s,transform .2s,color .2s}
        .nf-phone:hover{border-color:var(--nf-brass);color:var(--nf-linen);transform:translateY(-1px)}

        .nf-note{margin:16px 0 0;font-size:12px;color:rgba(250,246,239,.5);font-style:italic;max-width:42ch}

        @media (prefers-reduced-motion: reduce){
          .nf-inner{animation:none}
          .nf-button{animation:none}
        }

        .nf-root a:focus-visible,.nf-root button:focus-visible{outline:2px solid var(--nf-brass);outline-offset:3px}
      `}</style>

      <section className="nf-root" aria-labelledby="nf-title">
        <div aria-hidden className="nf-glow nf-glow--brass" />
        <div aria-hidden className="nf-glow nf-glow--wine" />
        <div aria-hidden className="nf-grain" />

        <div className="nf-inner">
          <div className="nf-visual" aria-hidden>
            <span className="nf-diamond nf-diamond--1" />
            <span className="nf-diamond nf-diamond--2" />
            <span className="nf-diamond nf-diamond--3" />
            <span className="nf-diamond nf-diamond--4" />
            <span className="nf-stitch nf-stitch--tl" />
            <span className="nf-stitch nf-stitch--tr" />
            <span className="nf-stitch nf-stitch--bl" />
            <span className="nf-stitch nf-stitch--br" />
            <span className="nf-thread nf-thread--1" />
            <span className="nf-thread nf-thread--2" />
            <div className="nf-button">
              <span className="nf-number">
                40<em>4</em>
              </span>
            </div>
          </div>

          <p className="nf-eyebrow">
            <span aria-hidden className="nf-eyebrow-line" />
            Page Not Found
            <span aria-hidden className="nf-eyebrow-line" />
          </p>

          <h1 id="nf-title" className="nf-h1">
            This cushion seems to have wandered off
            <em>the workshop bench.</em>
          </h1>

          <p className="nf-sub">
            The page you were looking for is either under reupholstery, moved to
            another drawer, or was never part of the pattern. Let&apos;s get you
            back to something real.
          </p>

          <div className="nf-cta-row">
            <Link href="/" className="nf-btn nf-btn--p">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" />
              </svg>
              Back to Home
            </Link>
            <Link href="/free-estimate" className="nf-btn nf-btn--g">
              Start a Free Estimate
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 12h14" /><path d="m13 6 6 6-6 6" />
              </svg>
            </Link>
          </div>

          <div className="nf-divider" aria-hidden>
            <span className="nf-divider-line" />
            <span className="nf-divider-diamond">◆</span>
            <span>or try</span>
            <span className="nf-divider-diamond">◆</span>
            <span className="nf-divider-line" />
          </div>

          <nav className="nf-links" aria-label="Alternative pages">
            <Link href="/services" className="nf-link">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 18v-3a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3" />
                <path d="M2 18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v1Z" />
              </svg>
              Services
            </Link>
            <Link href="/gallery" className="nf-link">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
              Gallery
            </Link>
            <Link href="/our-story" className="nf-link">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 2 4 6v6c0 5 3.5 9 8 10 4.5-1 8-5 8-10V6l-8-4Z" />
              </svg>
              Our Story
            </Link>
            <Link href="/contact" className="nf-link">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              Contact
            </Link>
          </nav>

          <a href="tel:+17814473111" className="nf-phone">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
            </svg>
            781-447-3111
          </a>

          <p className="nf-note">
            Prefer to talk it through? The workshop answers during opening hours
            (Tue–Fri 10–5, Sat 10–3).
          </p>
        </div>
      </section>
    </>
  );
}