import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
} from "three";
import { gsap } from "../../lib/gsap";
import ANIMATION from "../../config/animation";

/**
 * HeroSceneCanvas - one lazy-loaded WebGL renderer: wireframe shield,
 * lock detail and a drifting particle network. All resources are disposed.
 */
export default function HeroSceneCanvas({ smallScreen = false, finePointer = false }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const config = ANIMATION.three;
    const count = smallScreen ? config.particles.mobile : config.particles.desktop;
    const dprCap = smallScreen
      ? config.performance.mobilePixelRatio
      : config.performance.maxPixelRatio;
    const allowPointer = finePointer && !smallScreen;

    const scene = new Scene();
    const camera = new PerspectiveCamera(config.camera.fov, 1, 0.1, 100);
    camera.position.set(0, 0, config.camera.z);

    let renderer;
    try {
      renderer = new WebGLRenderer({
        alpha: true,
        antialias: !smallScreen,
        powerPreference: smallScreen ? "low-power" : "high-performance",
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.domElement.className = "block h-full w-full";
    mount.appendChild(renderer.domElement);

    const primary = new Color(config.colors.primary);
    const mid = new Color(config.colors.mid);
    const accent = new Color(config.colors.accent);
    const liveColor = primary.clone();

    const group = new Group();
    scene.add(group);

    // Procedural shield: no external 3D asset or texture download.
    const shieldShape = new Shape();
    shieldShape.moveTo(0, 1.5);
    shieldShape.bezierCurveTo(0.58, 1.38, 1.02, 1.04, 1.08, 0.42);
    shieldShape.bezierCurveTo(1.14, -0.32, 0.72, -1.12, 0, -1.58);
    shieldShape.bezierCurveTo(-0.72, -1.12, -1.14, -0.32, -1.08, 0.42);
    shieldShape.bezierCurveTo(-1.02, 1.04, -0.58, 1.38, 0, 1.5);

    const shieldGeometry = new ExtrudeGeometry(shieldShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 1,
      curveSegments: 5,
    });
    shieldGeometry.center();

    const shieldMaterial = new MeshBasicMaterial({
      color: liveColor.clone(),
      transparent: true,
      opacity: 0.07,
      side: DoubleSide,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const shield = new Mesh(shieldGeometry, shieldMaterial);
    group.add(shield);

    const edgeGeometry = new EdgesGeometry(shieldGeometry, 18);
    const edgeMaterial = new LineBasicMaterial({
      color: liveColor.clone(),
      transparent: true,
      opacity: 0.9,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const edges = new LineSegments(edgeGeometry, edgeMaterial);
    group.add(edges);

    const ringGeometry = new TorusGeometry(0.29, 0.024, 6, 24, Math.PI);
    const ringMaterial = new MeshBasicMaterial({
      color: accent.clone(),
      transparent: true,
      opacity: 0.8,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const ring = new Mesh(ringGeometry, ringMaterial);
    ring.position.set(0, 0.18, 0.16);
    group.add(ring);

    const lockGeometry = new BoxGeometry(0.44, 0.36, 0.05);
    const lockMaterial = ringMaterial.clone();
    const lockBody = new Mesh(lockGeometry, lockMaterial);
    lockBody.position.set(0, -0.08, 0.16);
    group.add(lockBody);

    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const radius = config.particles.radius;

    for (let index = 0; index < count; index += 1) {
      const offset = index * 3;
      positions[offset] = (Math.random() - 0.5) * radius * 2;
      positions[offset + 1] = (Math.random() - 0.5) * radius * 1.65;
      positions[offset + 2] = (Math.random() - 0.5) * radius;
      velocities[offset] = (Math.random() - 0.5) * 0.004;
      velocities[offset + 1] = (Math.random() - 0.5) * 0.004;
      velocities[offset + 2] = (Math.random() - 0.5) * 0.002;
    }

    const pointsGeometry = new BufferGeometry();
    pointsGeometry.setAttribute(
      "position",
      new BufferAttribute(positions, 3)
    );
    const pointsMaterial = new PointsMaterial({
      color: mid.clone(),
      size: smallScreen ? 0.04 : 0.03,
      transparent: true,
      opacity: 0.82,
      sizeAttenuation: true,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const points = new Points(pointsGeometry, pointsMaterial);
    group.add(points);

    const pairs = [];
    const maxDistanceSq = config.particles.linkDistance ** 2;
    for (let i = 0; i < count; i += 1) {
      for (let j = i + 1; j < count; j += 1) {
        const dx = positions[i * 3] - positions[j * 3];
        const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
        const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < maxDistanceSq) pairs.push([i, j]);
      }
    }

    const linkPositions = new Float32Array(pairs.length * 6);
    const linkGeometry = new BufferGeometry();
    linkGeometry.setAttribute(
      "position",
      new BufferAttribute(linkPositions, 3)
    );
    const linkMaterial = new LineBasicMaterial({
      color: liveColor.clone(),
      transparent: true,
      opacity: 0.18,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const links = new LineSegments(linkGeometry, linkMaterial);
    group.add(links);

    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    const scrollState = { progress: 0 };
    let baseRotation = 0;
    let raf = 0;
    let visible = true;
    let lastFrame = 0;

    const applyScrollColor = () => {
      const progress = scrollState.progress;
      liveColor.copy(primary).lerp(accent, progress * 0.72);
      shieldMaterial.color.copy(liveColor);
      edgeMaterial.color.copy(liveColor);
      linkMaterial.color.copy(liveColor);
      pointsMaterial.color.copy(mid).lerp(accent, progress * 0.55);
      edgeMaterial.opacity = 0.9 + progress * 0.08;
    };

    const scrollTween = gsap.to(scrollState, {
      progress: 1,
      ease: "none",
      onUpdate: applyScrollColor,
      scrollTrigger: {
        trigger: mount.closest("section") || mount.parentElement,
        start: "top top",
        end: "bottom top",
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });

    const updateLinks = () => {
      for (let index = 0; index < pairs.length; index += 1) {
        const [a, b] = pairs[index];
        const target = index * 6;
        linkPositions[target] = positions[a * 3];
        linkPositions[target + 1] = positions[a * 3 + 1];
        linkPositions[target + 2] = positions[a * 3 + 2];
        linkPositions[target + 3] = positions[b * 3];
        linkPositions[target + 4] = positions[b * 3 + 1];
        linkPositions[target + 5] = positions[b * 3 + 2];
      }
      linkGeometry.attributes.position.needsUpdate = true;
    };

    const tick = (time) => {
      const frameDelta = lastFrame ? Math.min((time - lastFrame) / 16.67, 3) : 1;
      lastFrame = time;

      baseRotation += config.motion.rotationSpeed * frameDelta;
      pointer.x +=
        (pointer.targetX - pointer.x) *
        Math.min(1, config.motion.pointerEase * frameDelta);
      pointer.y +=
        (pointer.targetY - pointer.y) *
        Math.min(1, config.motion.pointerEase * frameDelta);

      const progress = scrollState.progress;
      group.rotation.y =
        baseRotation +
        progress * config.motion.scrollSpin +
        pointer.x * config.motion.pointerTilt;
      group.rotation.x =
        -pointer.y * config.motion.pointerTilt * 0.6 + progress * 0.12;
      group.position.y = progress * config.motion.scrollRise;
      group.scale.setScalar(1 + progress * 0.1);
      camera.position.z = config.camera.z + progress * config.motion.scrollZoom;

      for (let index = 0; index < count; index += 1) {
        const offset = index * 3;
        positions[offset] += velocities[offset] * frameDelta;
        positions[offset + 1] += velocities[offset + 1] * frameDelta;
        positions[offset + 2] += velocities[offset + 2] * frameDelta;

        if (positions[offset] > radius) positions[offset] = -radius;
        if (positions[offset] < -radius) positions[offset] = radius;
        if (positions[offset + 1] > radius * 0.82)
          positions[offset + 1] = -radius * 0.82;
        if (positions[offset + 1] < -radius * 0.82)
          positions[offset + 1] = radius * 0.82;
      }
      pointsGeometry.attributes.position.needsUpdate = true;
      updateLinks();

      renderer.render(scene, camera);
      raf = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (raf || !visible || document.hidden) return;
      lastFrame = 0;
      raf = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      if (!raf) return;
      window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      const rect = mount.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
      renderer.setSize(width, height, false);
    };

    const onPointerMove = (event) => {
      pointer.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.01 }
    );

    resize();
    observer.observe(mount);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    if (allowPointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }
    start();

    const resizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    resizeObserver?.observe(mount);

    return () => {
      stop();
      observer.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      if (allowPointer) window.removeEventListener("pointermove", onPointerMove);
      scrollTween.scrollTrigger?.kill();
      scrollTween.kill();

      [
        shieldGeometry,
        edgeGeometry,
        ringGeometry,
        lockGeometry,
        pointsGeometry,
        linkGeometry,
      ].forEach((geometry) => geometry.dispose());
      [
        shieldMaterial,
        edgeMaterial,
        ringMaterial,
        lockMaterial,
        pointsMaterial,
        linkMaterial,
      ].forEach((material) => material.dispose());

      renderer.dispose();
      renderer.forceContextLoss?.();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [finePointer, smallScreen]);

  return <div ref={mountRef} className="h-full w-full" aria-hidden="true" />;
}
