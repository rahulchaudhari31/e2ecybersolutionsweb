/**
 * Single source of truth for animation timing and intensity.
 * Tweak values here rather than inside individual components.
 */
export const ANIMATION = {
  ease: "power3.out",
  easeSmooth: "power4.inOut",

  intro: {
    timeline: 0.95,
    exit: 0.42,
    revealAt: 0.92,
  },

  hero: {
    parallaxY: 9,
    glowY: -16,
    wordInterval: 1800,
    letterStagger: 0.035,
    letterDuration: 0.42,
  },

  header: {
    hideDuration: 0.42,
    scrollThreshold: 8,
    scrolledAt: 20,
  },

  reveal: {
    y: 28,
    duration: 0.82,
    stagger: 0.08,
    start: "top 86%",
  },

  counter: {
    duration: 1.7,
    start: "top 88%",
  },

  marquee: {
    duration: 32,
    reverseDuration: 48,
  },

  progress: {
    scrub: 0.25,
  },

  draw: {
    duration: 1.2,
    start: "top 82%",
  },

  three: {
    colors: {
      primary: "#CC0066",
      mid: "#F45BA8",
      accent: "#FFC83D",
      ink: "#14101A",
      cream: "#FAF5EC",
    },
    particles: {
      desktop: 78,
      mobile: 30,
      radius: 2.6,
      linkDistance: 0.95,
    },
    performance: {
      maxPixelRatio: 2,
      mobilePixelRatio: 1.5,
      mobileBreakpoint: 768,
    },
    motion: {
      rotationSpeed: 0.0016,
      pointerTilt: 0.2,
      pointerEase: 0.045,
      scrollSpin: Math.PI * 1.15,
      scrollZoom: 1.15,
      scrollRise: 0.35,
    },
    camera: {
      z: 5.4,
      fov: 42,
    },
  },
};

export default ANIMATION;
