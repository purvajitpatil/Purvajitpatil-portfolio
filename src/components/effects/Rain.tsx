"use client";
import { useEffect, useRef } from "react";

/** Rain in front of the city. Stops when it is off screen, in a hidden tab, or paused. */
export function Rain({ paused, className }: { paused: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w = 0, h = 0, frame = 0, visible = true, last = 0;
    type Drop = { x: number; y: number; z: number };
    let drops: Drop[] = [];
    const size = () => {
      w = canvas.width = canvas.clientWidth;
      h = canvas.height = canvas.clientHeight;
      drops = Array.from({ length: Math.min(170, Math.round(w / 7)) }, () => ({ x: Math.random() * w * 1.1, y: Math.random() * h, z: Math.random() }));
    };
    const draw = (t: number) => {
      frame = visible ? requestAnimationFrame(draw) : 0;
      const dt = Math.min((t - last) / 16.7, 3);
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(190,215,230,${0.1 + layer * 0.08})`;
        ctx.lineWidth = 0.6 + layer * 0.45;
        for (const d of drops) {
          if (Math.floor(d.z * 3) !== layer) continue;
          const speed = 11 + d.z * 17;
          const len = 10 + d.z * 26;
          d.y += speed * dt;
          d.x -= speed * 0.1 * dt;
          if (d.y > h + len) { d.y = -len; d.x = Math.random() * w * 1.1; }
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + len * 0.1, d.y - len);
        }
        ctx.stroke();
      }
    };
    const run = () => { if (visible && !frame) { last = performance.now(); frame = requestAnimationFrame(draw); } };
    const io = new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); run(); });
    size();
    io.observe(canvas);
    window.addEventListener("resize", size);
    return () => { cancelAnimationFrame(frame); io.disconnect(); window.removeEventListener("resize", size); ctx.clearRect(0, 0, w, h); };
  }, [paused]);
  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
