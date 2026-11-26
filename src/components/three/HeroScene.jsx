import { Suspense, lazy, useEffect, useState } from "react";
import HeroSceneFallback from "./HeroSceneFallback";
import useAnimationEnvironment from "../../hooks/useAnimationEnvironment";

const HeroSceneCanvas = lazy(() => import("./HeroSceneCanvas"));

function detectWebGL() {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl2") || canvas.getContext("webgl");
    return Boolean(context);
  } catch {
    return false;
  }
}

/**
 * HeroScene - lazy WebGL entry point with CSS/SVG fallback and motion gates.
 * The Three.js bundle is only requested when 3D can actually run.
 */
export default function HeroScene({ active = true, className = "" }) {
  const [webgl, setWebgl] = useState(null);
  const { reducedMotion, finePointer, smallScreen } =
    useAnimationEnvironment();

  useEffect(() => {
    setWebgl(detectWebGL());
  }, []);

  const canRender3D = active && webgl === true && !reducedMotion;

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {!active ? null : canRender3D ? (
        <Suspense fallback={<HeroSceneFallback />}>
          <HeroSceneCanvas
            smallScreen={smallScreen}
            finePointer={finePointer}
          />
        </Suspense>
      ) : (
        <HeroSceneFallback />
      )}
    </div>
  );
}
