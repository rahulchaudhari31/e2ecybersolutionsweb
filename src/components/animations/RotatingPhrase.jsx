import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import ANIMATION from "../../config/animation";
import useAnimationEnvironment from "../../hooks/useAnimationEnvironment";

/**
 * RotatingPhrase - GSAP letter-stagger phrase cycling, no SplitText license needed.
 */
export default function RotatingPhrase({
  words = [],
  interval = ANIMATION.hero.wordInterval,
  className = "",
}) {
  const [index, setIndex] = useState(0);
  const ref = useRef(null);
  const { reducedMotion } = useAnimationEnvironment();
  const word = words[index] || "";

  useEffect(() => {
    if (reducedMotion || words.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % words.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [interval, reducedMotion, words.length]);

  useGSAP(
    () => {
      const letters = ref.current?.querySelectorAll(".rp-letter");
      if (!letters?.length) return undefined;

      if (reducedMotion) {
        gsap.set(letters, { autoAlpha: 1, yPercent: 0, rotate: 0 });
        return undefined;
      }

      gsap.fromTo(
        letters,
        { autoAlpha: 0, yPercent: 110, rotate: 4 },
        {
          autoAlpha: 1,
          yPercent: 0,
          rotate: 0,
          duration: ANIMATION.hero.letterDuration,
          stagger: ANIMATION.hero.letterStagger,
          ease: ANIMATION.ease,
        }
      );

      return undefined;
    },
    {
      scope: ref,
      dependencies: [index, reducedMotion, word],
      revertOnUpdate: true,
    }
  );

  return (
    <span ref={ref} className={`inline-block ${className}`} aria-label={word}>
      {word.split("").map((letter, letterIndex) => (
        <span
          key={`${word}-${letterIndex}`}
          className="inline-block overflow-hidden align-bottom"
          aria-hidden="true"
        >
          <span className="rp-letter inline-block">{letter}</span>
        </span>
      ))}
    </span>
  );
}
