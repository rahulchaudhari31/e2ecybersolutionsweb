import useMediaQuery from "./useMediaQuery";

/**
 * Shared motion capability gates for GSAP and Three.js effects.
 */
export default function useAnimationEnvironment() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const smallScreen = useMediaQuery("(max-width: 767px)");

  return {
    reducedMotion,
    finePointer,
    smallScreen,
    allowRichMotion: !reducedMotion,
  };
}
