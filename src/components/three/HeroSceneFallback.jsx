import "./heroSceneFallback.css";

/**
 * Lightweight CSS/SVG shield shown before WebGL loads, on unsupported
 * devices, and for reduced-motion users.
 */
export default function HeroSceneFallback() {
  return (
    <div className="hero-scene-fallback" aria-hidden="true">
      <div className="hero-fallback-grid" />
      <div className="hero-fallback-sweep" />
      <svg
        className="hero-fallback-shield"
        viewBox="0 0 300 360"
        fill="none"
      >
        <path
          d="M150 14c52 18 92 50 104 102 14 60-12 128-104 196-92-68-118-136-104-196C58 64 98 32 150 14Z"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.8"
        />
        <path
          d="M150 42c39 14 69 39 79 79 11 47-10 98-79 151-69-53-90-104-79-151 10-40 40-65 79-79Z"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.45"
        />
        <path
          d="M126 164v-20a24 24 0 0 1 48 0v20"
          stroke="#FFC83D"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x="114"
          y="160"
          width="72"
          height="62"
          rx="12"
          stroke="#F45BA8"
          strokeWidth="3"
        />
        <circle cx="150" cy="187" r="5" fill="#CC0066" />
      </svg>
      <span className="hero-fallback-node" />
      <span className="hero-fallback-node" />
      <span className="hero-fallback-node" />
    </div>
  );
}
