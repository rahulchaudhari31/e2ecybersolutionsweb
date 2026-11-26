import { useRef } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import ANIMATION from "../../config/animation";
import useAnimationEnvironment from "../../hooks/useAnimationEnvironment";

/**
 * ScrollProgress - GSAP-driven top progress bar, single ScrollTrigger owner.
 */
export default function ScrollProgress() {
  const barRef = useRef(null);
  const { reducedMotion } = useAnimationEnvironment();

  useGSAP(
    () => {
      const bar = barRef.current;
      if (!bar || typeof document === "undefined") return undefined;

      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: reducedMotion ? true : ANIMATION.progress.scrub,
            invalidateOnRefresh: true,
          },
        }
      );

      return undefined;
    },
    { scope: barRef, dependencies: [reducedMotion] }
  );

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[75] h-[3px] origin-left bg-pink"
    />
  );
}
