import { useCallback, useRef } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import ANIMATION from "../../config/animation";
import { site } from "../../data/site";

export const PRELOADER_KEY = "e2e:intro-played";

function markPlayed() {
  try {
    window.sessionStorage.setItem(PRELOADER_KEY, "1");
  } catch {
    // Session storage can be unavailable in private browsing.
  }
}

/**
 * Preloader - one short GSAP branded timeline, then a quick reveal wipe.
 */
export default function Preloader({ onReveal, onDone }) {
  const rootRef = useRef(null);
  const logoRef = useRef(null);
  const ringRef = useRef(null);
  const brandRef = useRef(null);
  const barRef = useRef(null);
  const captionRef = useRef(null);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    markPlayed();
    onDone();
  }, [onDone]);

  useGSAP(
    () => {
      const root = rootRef.current;
      const ring = ringRef.current;
      if (!root || !ring) return undefined;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        markPlayed();
        onReveal();
        finish();
        return undefined;
      }

      const html = document.documentElement;
      const body = document.body;
      const previousHtmlOverflow = html.style.overflow;
      const previousBodyOverflow = body.style.overflow;
      html.style.overflow = "hidden";
      body.style.overflow = "hidden";

      const length = ring.getTotalLength();
      gsap.set(ring, {
        strokeDasharray: length,
        strokeDashoffset: length,
      });

      const timeline = gsap.timeline({ onComplete: finish });

      timeline
        .fromTo(
          logoRef.current,
          { autoAlpha: 0, scale: 0.55, rotate: -10 },
          {
            autoAlpha: 1,
            scale: 1,
            rotate: 0,
            duration: 0.48,
            ease: ANIMATION.ease,
          },
          0
        )
        .to(
          ring,
          {
            strokeDashoffset: 0,
            duration: 0.78,
            ease: "power2.inOut",
          },
          0.04
        )
        .fromTo(
          brandRef.current,
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.5, ease: ANIMATION.ease },
          0.26
        )
        .fromTo(
          barRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.82,
            ease: ANIMATION.ease,
          },
          0.08
        )
        .fromTo(
          captionRef.current,
          { autoAlpha: 0 },
          { autoAlpha: 0.7, duration: 0.34 },
          0.5
        )
        .call(onReveal)
        .to(root, {
          yPercent: -100,
          duration: ANIMATION.intro.exit,
          ease: ANIMATION.easeSmooth,
        });

      return () => {
        timeline.kill();
        html.style.overflow = previousHtmlOverflow;
        body.style.overflow = previousBodyOverflow;
      };
    },
    {
      scope: rootRef,
      dependencies: [finish, onReveal],
    }
  );

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-ink text-cream"
    >
      <div
        className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-pink/20 blur-[110px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-sunshine/10 blur-[110px]"
        aria-hidden="true"
      />

      <p className="sr-only" role="status">
        Loading e2e Cyber Solutions
      </p>

      <div className="relative flex flex-col items-center px-6 text-center">
        <div
          ref={logoRef}
          className="relative flex h-24 w-24 items-center justify-center rounded-[1.9rem] bg-pink shadow-pink sm:h-28 sm:w-28"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 112 112"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <rect
              ref={ringRef}
              x="2"
              y="2"
              width="108"
              height="108"
              rx="30"
              stroke="rgba(250,245,236,0.42)"
              strokeWidth="1"
            />
          </svg>
          <span className="font-display text-2xl font-extrabold tracking-tighter sm:text-3xl">
            e2e
          </span>
          <span className="absolute -right-1.5 -top-1.5 h-3 w-3 rounded-full bg-sunshine ring-2 ring-ink" />
        </div>

        <div ref={brandRef} className="mt-7">
          <p className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {site.name}
          </p>
          <p className="mt-2 font-hand text-2xl text-sunshine">
            {site.tagline}
          </p>
        </div>

        <div
          className="mt-9 h-px w-40 overflow-hidden bg-cream/15 sm:w-52"
          aria-hidden="true"
        >
          <span
            ref={barRef}
            className="block h-full w-full origin-left bg-pink"
          />
        </div>
        <p
          ref={captionRef}
          className="mt-3 text-[9px] font-semibold uppercase tracking-[0.26em] text-cream/65"
          aria-hidden="true"
        >
          Warming up the chaos
        </p>
      </div>
    </div>
  );
}
