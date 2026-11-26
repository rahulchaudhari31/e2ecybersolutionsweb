import { useRef } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import ANIMATION from "../../config/animation";
import useAnimationEnvironment from "../../hooks/useAnimationEnvironment";

/**
 * DrawLine - procedural SVG path draw on scroll, with static reduced-motion output.
 */
export default function DrawLine({
  d,
  viewBox = "0 0 200 20",
  className = "",
  strokeWidth = 3,
  stroke = "currentColor",
  scrub = true,
  duration = ANIMATION.draw.duration,
}) {
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const { reducedMotion } = useAnimationEnvironment();

  useGSAP(
    () => {
      const path = pathRef.current;
      if (!path) return undefined;

      const length = path.getTotalLength();
      gsap.set(path, {
        strokeDasharray: length,
        strokeDashoffset: reducedMotion ? 0 : length,
      });

      if (reducedMotion) return undefined;

      gsap.to(path, {
        strokeDashoffset: 0,
        ease: scrub ? "none" : ANIMATION.ease,
        duration: scrub ? undefined : duration,
        scrollTrigger: scrub
          ? {
              trigger: svgRef.current,
              start: ANIMATION.draw.start,
              end: "bottom 60%",
              scrub: 0.6,
            }
          : undefined,
      });

      return undefined;
    },
    { scope: svgRef, dependencies: [reducedMotion, d, scrub, duration] }
  );

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        ref={pathRef}
        d={d}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}
