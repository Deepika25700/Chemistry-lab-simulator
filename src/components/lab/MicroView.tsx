import { useEffect, useRef } from "react";

type Props = { species: string[]; temp: number; reacting: boolean };

const PALETTE: Record<string, string> = {
  H: "#e2e8f0",
  O: "#f87171",
  Na: "#a78bfa",
  Cl: "#4ade80",
  Cu: "#38bdf8",
  S: "#facc15",
  Ca: "#fb923c",
  C: "#94a3b8",
  Zn: "#67e8f9",
  Mg: "#f0abfc",
};

function atomsFor(ids: string[]): { label: string; color: string }[] {
  const out: { label: string; color: string }[] = [];
  const push = (l: string) => out.push({ label: l, color: PALETTE[l] ?? "#94a3b8" });
  if (ids.length === 0) {
    push("H");
    push("O");
  }
  ids.forEach((id) => {
    const tokens = id.match(/[A-Z][a-z]?/g) ?? ["C"];
    tokens.slice(0, 3).forEach(push);
  });
  return out;
}

export function MicroView({ species, temp, reacting }: Props) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const dataRef = useRef({ species, temp, reacting });
  dataRef.current = { species, temp, reacting };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      canvas.style.width = `${parent.clientWidth}px`;
      canvas.style.height = `${parent.clientHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    type P = { x: number; y: number; vx: number; vy: number; r: number; color: string; label: string };
    let parts: P[] = [];
    let signature = "";
    let raf = 0;

    const build = () => {
      const W = canvas.clientWidth || 300;
      const H = canvas.clientHeight || 200;
      const atoms = atomsFor(dataRef.current.species);
      parts = Array.from({ length: 26 }, (_, i) => {
        const a = atoms[i % atoms.length] ?? { label: "H", color: "#e2e8f0" };
        return {
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 1.6,
          vy: (Math.random() - 0.5) * 1.6,
          r: a.label.length > 1 ? 11 : 8,
          color: a.color,
          label: a.label,
        };
      });
    };

    const loop = () => {
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      const d = dataRef.current;
      const sig = d.species.join(",");
      if (sig !== signature || parts.length === 0) {
        signature = sig;
        build();
      }
      const speed = 0.5 + Math.min(2.5, d.temp / 45) + (d.reacting ? 0.8 : 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(2, 6, 23, 0.5)";
      ctx.fillRect(0, 0, W, H);

      parts.forEach((p) => {
        p.x += p.vx * speed;
        p.y += p.vy * speed;
        if (p.x < p.r || p.x > W - p.r) p.vx *= -1;
        if (p.y < p.r || p.y > H - p.r) p.vy *= -1;
        p.x = Math.max(p.r, Math.min(W - p.r, p.x));
        p.y = Math.max(p.r, Math.min(H - p.r, p.y));
      });

      // bonds between close particles
      for (let i = 0; i < parts.length; i++) {
        for (let j = i + 1; j < parts.length; j++) {
          const a = parts[i] as P;
          const b = parts[j] as P;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 46) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - dist / 46) * 0.35})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      parts.forEach((p) => {
        const g = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, 1, p.x, p.y, p.r);
        g.addColorStop(0, "rgba(255,255,255,0.9)");
        g.addColorStop(0.35, p.color);
        g.addColorStop(1, "rgba(0,0,0,0.45)");
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.fillStyle = "rgba(2,6,23,0.9)";
        ctx.font = "700 8px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.label, p.x, p.y + 0.5);
      });

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="h-full w-full rounded-lg" />;
}
