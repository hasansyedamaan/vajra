"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  opacity: number;
  hue: number;
}

export default function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const count = Math.min(35, Math.floor((canvas.width * canvas.height) / 30000));
    particles.current = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.35 + 0.08,
      hue: 220 + Math.random() * 40,
    }));

    let frame = 0;
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const p = particles.current;
      for (let i = 0; i < p.length; i++) {
        const pi = p[i];
        pi.x += pi.vx + Math.sin(frame * 0.002 + i) * 0.03;
        pi.y += pi.vy + Math.cos(frame * 0.002 + i) * 0.03;

        if (pi.x < -10) pi.x = canvas.width + 10;
        if (pi.x > canvas.width + 10) pi.x = -10;
        if (pi.y < -10) pi.y = canvas.height + 10;
        if (pi.y > canvas.height + 10) pi.y = -10;

        ctx.beginPath();
        ctx.arc(pi.x, pi.y, pi.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${pi.hue}, 50%, 70%, ${pi.opacity})`;
        ctx.fill();

        for (let j = i + 1; j < p.length; j++) {
          const pj = p[j];
          const dx = pi.x - pj.x;
          const dy = pi.y - pj.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 90) {
            ctx.beginPath();
            ctx.moveTo(pi.x, pi.y);
            ctx.lineTo(pj.x, pj.y);
            ctx.strokeStyle = `hsla(220, 40%, 80%, ${(1 - dist / 90) * 0.06})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  );
}
