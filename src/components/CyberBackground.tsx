/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from "react";

export default function CyberBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (canvas) {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      }
    };

    window.addEventListener("resize", handleResize);

    // Dynamic grid nodes
    const particles: { x: number; y: number; vx: number; vy: number; radius: number }[] = [];
    const particleCount = 45;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2 + 1,
      });
    }

    const draw = () => {
      ctx.fillStyle = "rgba(5, 5, 8, 0.2)"; // Elegant Dark background color (#050508) with alpha
      ctx.fillRect(0, 0, width, height);

      // Draw futuristic grid background
      ctx.strokeStyle = "rgba(30, 41, 59, 0.15)";
      ctx.lineWidth = 1;
      const gridSize = 60;
      
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw cyber glowing orbs
      const time = Date.now() * 0.0005;
      const orb1X = width * 0.3 + Math.sin(time * 0.8) * 150;
      const orb1Y = height * 0.4 + Math.cos(time * 0.5) * 100;
      const orb2X = width * 0.7 + Math.cos(time * 0.6) * 180;
      const orb2Y = height * 0.6 + Math.sin(time * 0.7) * 120;

      // Glowing blue orb
      let gradient1 = ctx.createRadialGradient(orb1X, orb1Y, 10, orb1X, orb1Y, 400);
      gradient1.addColorStop(0, "rgba(59, 130, 246, 0.08)");
      gradient1.addColorStop(0.5, "rgba(147, 51, 234, 0.04)");
      gradient1.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradient1;
      ctx.beginPath();
      ctx.arc(orb1X, orb1Y, 400, 0, Math.PI * 2);
      ctx.fill();

      // Glowing purple orb
      let gradient2 = ctx.createRadialGradient(orb2X, orb2Y, 10, orb2X, orb2Y, 350);
      gradient2.addColorStop(0, "rgba(168, 85, 247, 0.08)");
      gradient2.addColorStop(0.5, "rgba(59, 130, 246, 0.03)");
      gradient2.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradient2;
      ctx.beginPath();
      ctx.arc(orb2X, orb2Y, 350, 0, Math.PI * 2);
      ctx.fill();

      // Draw and connect matrix nodes
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.fillStyle = "rgba(147, 51, 234, 0.4)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        // Connect nodes near each other
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.12;
            ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="cyber-nodes-canvas"
      className="fixed inset-0 pointer-events-none z-0"
    />
  );
}
