import { useRef } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import ANIMATION from "../../config/animation";
import useAnimationEnvironment from "../../hooks/useAnimationEnvironment";

/**
 * Marquee - seamless GSAP loop with hover/focus pause and reduced-motion static state.
 */
export default function Marquee({
  items = [],
  className = "",
  itemClassName = "",
  separator = "✳",
  ariaLabel,
  reverse = false,
}) {
  const groupRef = useRef(null);
  const trackRef = useRef(null);
  const tweenRef = useRef(null);
  const { reducedMotion } = useAnimationEnvironment();
  const loop = [...items, ...items];

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return undefined;

      if (reducedMotion) {
        gsap.set(track, { xPercent: 0 });
        return undefined;
      }

      const from = reverse ? -50 : 0;
      const to = reverse ? 0 : -50;
      tweenRef.current = gsap.fromTo(
        track,
        { xPercent: from },
        {
          xPercent: to,
          duration: reverse ? ANIMATION.marquee.reverseDuration : ANIMATION.marquee.duration,
          ease: "none",
          repeat: -1,
        }
      );

      return undefined;
    },
    { scope: groupRef, dependencies: [reducedMotion, reverse] }
  );

  const pause = () => tweenRef.current?.pause();
  const resume = () => tweenRef.current?.resume();

  const Half = ({ hidden = false }) => (
    <div
      className="flex shrink-0 items-center"
      aria-hidden={hidden ? "true" : undefined}
    >
      {loop.map((item, index) => (
        <span
          key={`${item}-${index}`}
          className={`flex items-center whitespace-nowrap ${itemClassName}`}
        >
          <span>{item}</span>
          <span
            className="mx-5 text-[0.7em] opacity-50 sm:mx-7"
            aria-hidden="true"
          >
            {separator}
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      ref={groupRef}
      className={`marquee-group relative flex overflow-hidden ${className}`}
      role="marquee"
      aria-label={ariaLabel}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocusCapture={pause}
      onBlurCapture={resume}
    >
      <div ref={trackRef} className="marquee-track flex w-max will-change-transform">
        <Half />
        <Half hidden />
      </div>
    </div>
  );
}
