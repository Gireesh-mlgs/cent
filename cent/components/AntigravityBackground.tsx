"use client";

import { useEffect, useRef } from "react";

type Particle = { x:number; y:number; vx:number; vy:number; size:number; color:string };

export default function AntigravityBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const colors = ["rgba(212,255,54,.8)", "rgba(212,255,54,.4)", "rgba(255,255,255,.2)"];
    const pointer = { x: null as number | null, y: null as number | null, radius: 140 };
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frameId = 0;
    let lastFrame = 0;
    let disposed = false;

    const makeParticles = () => {
      const areaCount = Math.floor((width * height) / 9500);
      const deviceCap = window.matchMedia("(max-width: 640px)").matches ? 38
        : window.matchMedia("(max-width: 1024px)").matches ? 62
        : (navigator.hardwareConcurrency || 8) <= 4 ? 72 : 108;
      const count = Math.max(24, Math.min(deviceCap, areaCount));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - .5) * 1.1,
        vy: (Math.random() - .5) * 1.1,
        size: Math.random() * 2 + 1,
        color: colors[Math.floor(Math.random() * colors.length)]
      }));
    };

    const resize = () => {
      const nextWidth = Math.max(1, window.innerWidth);
      const nextHeight = Math.max(1, window.innerHeight);
      width = nextWidth;
      height = nextHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeParticles();
      if (reducedMotion) draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotion) {
          if (pointer.x !== null && pointer.y !== null) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance > 0 && distance < pointer.radius) {
              const force = (pointer.radius - distance) / pointer.radius;
              p.x -= (dx / distance) * force * 6;
              p.y -= (dy / distance) * force * 6;
            } else {
              p.x += p.vx;
              p.y += p.vy;
            }
          } else {
            p.x += p.vx;
            p.y += p.vy;
          }
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
          p.x = Math.max(0, Math.min(width, p.x));
          p.y = Math.max(0, Math.min(height, p.y));
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared < 16000) {
            const opacity = (1 - distanceSquared / 16000) * .4;
            ctx.strokeStyle = "rgba(212,255,54," + opacity + ")";
            ctx.lineWidth = .8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }
    };

    const animate = (time: number) => {
      if (disposed || document.hidden) return;
      const mobile = window.matchMedia("(max-width: 640px)").matches;
      const interval = mobile ? 1000 / 30 : 1000 / 45;
      if (time - lastFrame >= interval) {
        draw();
        lastFrame = time;
      }
      frameId = window.requestAnimationFrame(animate);
    };

    const start = () => {
      if (reducedMotion || disposed || document.hidden || frameId) return;
      lastFrame = 0;
      frameId = window.requestAnimationFrame(animate);
    };
    const stop = () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
      }
    };
    const onPointerLeave = () => {
      pointer.x = null;
      pointer.y = null;
    };
    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };
    let resizeFrame = 0;
    const onResize = () => {
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        resize();
      });
    };

    resize();
    start();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      stop();
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="cw-antigravity" aria-hidden="true" />;
}
