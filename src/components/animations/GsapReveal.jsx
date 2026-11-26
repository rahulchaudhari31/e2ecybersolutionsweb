import { useRef } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import ANIMATION from "../../config/animation";
import useAnimationEnvironment from "../../hooks/useAnimationEnvironment";

/**
 * Reveal - reusable GSAP/ScrollTrigger fade-and-slide wrapper.
 * Stagger is applied to direct children when `stagger` is provided.
 */
export default function GsapReveal({
  as: Tag = "div",
  children,
  className = "",
  delay = 0,
  y = ANIMATION.reveal.y,
  stagger = 0,
  duration = ANIMATION.reveal.duration,
  once = true,
  ...rest
}) {
  const ref = useRef(null);
  const { reducedMotion } = useAnimationEnvironment();

  useGSAP(
    () => {
      const element = ref.current;
      if (!element || reducedMotion) return undefined;

      const targets = stagger ? Array.from(element.children) : element;
      if (Array.isArray(targets) && targets.length === 0) return undefined;

      gsap.fromTo(
        targets,
        { autoAlpha: 0, y },
        {
          autoAlpha: 1,
          y: 0,
          duration,
          delay,
          ease: ANIMATION.ease,
          stagger,
          scrollTrigger: {
            trigger: element,
            start: ANIMATION.reveal.start,
            once,
          },
        }
      );

      return undefined;
    },
    {
      scope: ref,
      dependencies: [reducedMotion, delay, y, stagger, duration, once],
    }
  );

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}
