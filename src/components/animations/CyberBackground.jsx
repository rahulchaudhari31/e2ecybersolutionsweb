import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import useMediaQuery from "../../hooks/useMediaQuery";

/**
 * CyberBackground - subtle animated grid + floating particles for hero.
 * Tweak: density, speed, color via props.
 */
export default function CyberBackground({
  className = "",
  density = 42,
  color = "204, 0, 102",
}) {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    if (reducedMotion) return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999 };
    const count = finePointer ? density : Math.max(18, Math.floor(density * 0.55));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018,
      vy: (Math.random() - 0.5) * 0.00018,
      r: 0.8 + Math.random() * 1.8,
      a: 0.18 + Math.random() * 0.45,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointer = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const drawGrid = () => {
      const gap = width < 640 ? 36 : 52;
      ctx.strokeStyle = `rgba(${color},0.08)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += gap) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += gap) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();
    };

    const tick = () => {
      if (!visible) return;
      ctx.clearRect(0, 0, width, height);
      drawGrid();

      // soft scan sweep
      const t = performance.now() * 0.00025;
      const sweepY = ((t % 1) * (height + 160)) - 80;
      const grad = ctx.createLinearGradient(0, sweepY - 60, 0, sweepY + 60);
      grad.addColorStop(0, `rgba(${color},0)`);
      grad.addColorStop(0.5, `rgba(${color},0.045)`);
      grad.addColorStop(1, `rgba(${color},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, sweepY - 60, width, 120);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;
        if (p.y < -0.05) p.y = 1.05;
        if (p.y > 1.05) p.y = -0.05;

        const px = p.x * width;
        const py = p.y * height;
        const dx = px - pointer.x;
        const dy = py - pointer.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const pull = finePointer && dist < 130 ? (130 - dist) / 130 : 0;
        const ox = (dx / dist) * pull * 10;
        const oy = (dy / dist) * pull * 10;

        ctx.beginPath();
        ctx.fillStyle = `rgba(${color},${p.a + pull * 0.25})`;
        ctx.arc(px + ox, py + oy, p.r + pull * 1.2, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const qx = q.x * width;
          const qy = q.y * height;
          const lx = px - qx;
          const ly = py - qy;
          const ld = lx * lx + ly * ly;
          const maxD = width < 640 ? 90 : 120;
          if (ld < maxD * maxD) {
            const alpha = (1 - Math.sqrt(ld) / maxD) * 0.12;
            ctx.strokeStyle = `rgba(${color},${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(qx, qy);
            ctx.stroke();
          }
        }
      }

      raf = window.requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          window.cancelAnimationFrame(raf);
          raf = window.requestAnimationFrame(tick);
        } else {
          window.cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.01 }
    );

    resize();
    io.observe(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    raf = window.requestAnimationFrame(tick);

    return () => {
      io.disconnect();
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [color, density, finePointer, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
}
