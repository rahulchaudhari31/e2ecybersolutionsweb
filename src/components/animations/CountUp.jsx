import { useRef } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import ANIMATION from "../../config/animation";
import useAnimationEnvironment from "../../hooks/useAnimationEnvironment";

/**
 * CountUp - GSAP/ScrollTrigger number counter, static for reduced motion.
 */
export default function CountUp({
  value,
  prefix = "",
  suffix = "",
  duration = ANIMATION.counter.duration,
  decimals = 0,
  locale = "en-GB",
  startOnView = true,
  className = "",
}) {
  const ref = useRef(null);
  const { reducedMotion } = useAnimationEnvironment();

  const format = (amount) =>
    `${prefix}${new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount)}${suffix}`;

  useGSAP(
    () => {
      const node = ref.current;
      if (!node) return undefined;

      if (reducedMotion || !startOnView) {
        node.textContent = format(value);
        return undefined;
      }

      const counter = { value: 0 };
      node.textContent = format(0);

      gsap.to(counter, {
        value,
        duration,
        ease: ANIMATION.ease,
        onUpdate: () => {
          node.textContent = format(counter.value);
        },
        scrollTrigger: {
          trigger: node,
          start: ANIMATION.counter.start,
          once: true,
        },
      });

      return undefined;
    },
    {
      scope: ref,
      dependencies: [
        value,
        prefix,
        suffix,
        duration,
        decimals,
        locale,
        startOnView,
        reducedMotion,
      ],
    }
  );

  return (
    <span ref={ref} className={className}>
      {format(0)}
    </span>
  );
}
