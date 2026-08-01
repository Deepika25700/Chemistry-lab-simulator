import { useEffect, useRef } from "react";

export type BenchEffects = {
  bubbles?: boolean;
  bubbleDensity?: "low" | "high";
  precipitate?: boolean;
  precipitateColor?: string;
  smoke?: boolean;
  flame?: boolean;
};

type Props = {
  targetColor: string;
  level: number; // 0..1
  temp: number;
  effects: BenchEffects;
  burnerOn: boolean;
  stirTick: number;
  sloshTick: number;
  vessel: "beaker" | "flask";
};

type RGBA = [number, number, number, number];

function parseColor(c: string): RGBA {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m || !m[1]) return [200, 230, 255, 0.5];
  const parts = m[1].split(",").map((x) => parseFloat(x.trim()));
  return [parts[0] ?? 200, parts[1] ?? 230, parts[2] ?? 255, parts[3] ?? 1];
}

type Bubble = { x: number; y: number; r: number; v: number; life: number };
type Grain = { x: number; y: number; r: number; v: number; settled: boolean };
type Puff = { x: number; y: number; r: number; v: number; life: number };

export function BenchCanvas(props: Props) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const state = useRef({
    cur: parseColor(props.targetColor) as RGBA,
    from: parseColor(props.targetColor) as RGBA,
    t: 1,
    bubbles: [] as Bubble[],
    grains: [] as Grain[],
    puffs: [] as Puff[],
    sediment: 0,
    slosh: 0,
    stir: 0,
    level: props.level,
  });
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    state.current.from = state.current.cur;
    state.current.t = 0;
  }, [props.targetColor]);

  useEffect(() => {
    state.current.slosh = 1;
  }, [props.sloshTick]);

  useEffect(() => {
    state.current.stir = 1;
  }, [props.stirTick]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    let time = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      canvas.style.width = `${parent.clientWidth}px`;
      canvas.style.height = `${parent.clientHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const draw = (now: number) => {
      const dt = Math.min(50, now - last) / 16.67;
      last = now;
      time += dt;
      const s = state.current;
      const p = propsRef.current;
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      ctx.clearRect(0, 0, W, H);

      // ---- vessel geometry
      const vw = Math.min(300, W * 0.5);
      const vh = Math.min(340, H * 0.62);
      const vx = W / 2 - vw / 2;
      const vy = H * 0.16;
      const bottom = vy + vh;

      // color interpolation over ~1.5s
      s.t = Math.min(1, s.t + dt / 90);
      const target = parseColor(p.targetColor);
      const e = s.t * s.t * (3 - 2 * s.t);
      s.cur = [0, 1, 2, 3].map((i) => (s.from[i] ?? 0) + ((target[i] ?? 0) - (s.from[i] ?? 0)) * e) as RGBA;

      s.level += (p.level - s.level) * 0.06 * dt;
      s.slosh = Math.max(0, s.slosh - 0.012 * dt);
      s.stir = Math.max(0, s.stir - 0.004 * dt);

      const liqTop = bottom - Math.max(0, s.level) * (vh - 16);
      const [cr, cg, cb, ca] = s.cur;

      const glassPath = (inset: number) => {
        ctx.beginPath();
        if (p.vessel === "beaker") {
          ctx.moveTo(vx + inset, vy + inset);
          ctx.lineTo(vx + inset, bottom - inset - 14);
          ctx.quadraticCurveTo(vx + inset, bottom - inset, vx + inset + 16, bottom - inset);
          ctx.lineTo(vx + vw - inset - 16, bottom - inset);
          ctx.quadraticCurveTo(vx + vw - inset, bottom - inset, vx + vw - inset, bottom - inset - 14);
          ctx.lineTo(vx + vw - inset, vy + inset);
        } else {
          const neck = vw * 0.22;
          ctx.moveTo(W / 2 - neck / 2, vy + inset);
          ctx.lineTo(W / 2 - neck / 2, vy + vh * 0.28);
          ctx.lineTo(vx + inset + 6, bottom - inset - 12);
          ctx.quadraticCurveTo(vx + inset, bottom - inset, vx + inset + 22, bottom - inset);
          ctx.lineTo(vx + vw - inset - 22, bottom - inset);
          ctx.quadraticCurveTo(vx + vw - inset, bottom - inset, vx + vw - inset - 6, bottom - inset - 12);
          ctx.lineTo(W / 2 + neck / 2, vy + vh * 0.28);
          ctx.lineTo(W / 2 + neck / 2, vy + inset);
        }
      };

      // ---- liquid (clipped to vessel)
      ctx.save();
      glassPath(3);
      ctx.clip();

      const amp = 3 + s.slosh * 14 + s.stir * 6;
      ctx.beginPath();
      ctx.moveTo(vx, H);
      ctx.lineTo(vx, liqTop);
      for (let x = 0; x <= vw; x += 6) {
        const y =
          liqTop +
          Math.sin(x * 0.035 + time * 0.09) * amp * 0.5 +
          Math.sin(x * 0.017 - time * 0.06) * amp * 0.5;
        ctx.lineTo(vx + x, y);
      }
      ctx.lineTo(vx + vw, H);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, liqTop, 0, bottom);
      grad.addColorStop(0, `rgba(${cr},${cg},${cb},${Math.min(1, ca + 0.1)})`);
      grad.addColorStop(1, `rgba(${cr * 0.7},${cg * 0.7},${cb * 0.8},${Math.min(1, ca + 0.25)})`);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,0.35)`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // ---- bubbles
      if (p.effects.bubbles && s.level > 0.05) {
        const rate = p.effects.bubbleDensity === "high" ? 4 : 1.6;
        for (let i = 0; i < rate; i++) {
          if (Math.random() < 0.5)
            s.bubbles.push({
              x: vx + 18 + Math.random() * (vw - 36),
              y: bottom - 10 - Math.random() * 20,
              r: 1.5 + Math.random() * 4.5,
              v: 0.5 + Math.random() * 1.6,
              life: 1,
            });
        }
      }
      s.bubbles = s.bubbles.filter((b) => {
        b.y -= b.v * dt;
        b.x += Math.sin(b.y * 0.06) * 0.4;
        const surface = liqTop + Math.sin(b.x * 0.03 + time * 0.09) * amp * 0.5;
        if (b.y <= surface) {
          b.life -= 0.16 * dt;
          b.r += 0.25 * dt;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, Math.max(0.5, b.r), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${0.55 * b.life})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${0.15 * b.life})`;
        ctx.fill();
        return b.life > 0 && b.y > liqTop - 24;
      });

      // ---- precipitate
      if (p.effects.precipitate && s.level > 0.05) {
        if (Math.random() < 0.35)
          s.grains.push({
            x: vx + 16 + Math.random() * (vw - 32),
            y: liqTop + 6,
            r: 1 + Math.random() * 2.6,
            v: 0.25 + Math.random() * 0.5,
            settled: false,
          });
        s.sediment = Math.min(46, s.sediment + 0.02 * dt);
      }
      const pc = p.effects.precipitateColor ?? "#93c5fd";
      if (s.sediment > 0.5) {
        ctx.beginPath();
        ctx.moveTo(vx, bottom);
        for (let x = 0; x <= vw; x += 10) {
          ctx.lineTo(vx + x, bottom - s.sediment + Math.sin(x * 0.08) * 3);
        }
        ctx.lineTo(vx + vw, bottom);
        ctx.closePath();
        ctx.fillStyle = pc;
        ctx.globalAlpha = 0.75;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      s.grains = s.grains.filter((g) => {
        if (!g.settled) {
          g.y += g.v * dt;
          g.x += Math.sin(g.y * 0.05 + g.r) * 0.35;
          if (g.y >= bottom - s.sediment - g.r) g.settled = true;
        }
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fillStyle = pc;
        ctx.globalAlpha = 0.85;
        ctx.fill();
        ctx.globalAlpha = 1;
        return !g.settled;
      });

      ctx.restore();

      // ---- glass body
      glassPath(0);
      ctx.strokeStyle = "rgba(190, 225, 255, 0.55)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.fill();
      // graduation marks
      ctx.strokeStyle = "rgba(190, 225, 255, 0.3)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 5; i++) {
        const y = bottom - (vh / 6) * i;
        ctx.beginPath();
        ctx.moveTo(vx + vw - 26, y);
        ctx.lineTo(vx + vw - 6, y);
        ctx.stroke();
      }
      // highlight
      ctx.beginPath();
      ctx.moveTo(vx + 14, vy + 26);
      ctx.lineTo(vx + 14, bottom - 40);
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 6;
      ctx.stroke();

      // ---- smoke / steam
      const hot = p.temp > 60;
      if ((p.effects.smoke || hot) && Math.random() < 0.4) {
        s.puffs.push({
          x: W / 2 + (Math.random() - 0.5) * vw * 0.4,
          y: liqTop - 4,
          r: 6 + Math.random() * 10,
          v: 0.5 + Math.random() * 0.8,
          life: 1,
        });
      }
      s.puffs = s.puffs.filter((q) => {
        q.y -= q.v * dt;
        q.x += Math.sin(q.y * 0.02) * 0.5;
        q.r += 0.25 * dt;
        q.life -= 0.008 * dt;
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 232, 240, ${0.12 * Math.max(0, q.life)})`;
        ctx.fill();
        return q.life > 0 && q.y > 0;
      });

      // ---- flame
      const flaming = p.burnerOn || p.effects.flame || p.temp > 90;
      if (flaming) {
        const fx = W / 2;
        const fy = bottom + 8;
        for (let i = 0; i < 18; i++) {
          const f = i / 18;
          const wob = Math.sin(time * 0.3 + i) * 4 * f;
          const h = 54 * (1 - f) + Math.sin(time * 0.4 + i * 0.6) * 5;
          ctx.beginPath();
          ctx.ellipse(fx + wob, fy + 10 - f * 46, 16 * (1 - f) + 4, h * 0.35 + 4, 0, 0, Math.PI * 2);
          ctx.fillStyle =
            f < 0.35
              ? `rgba(59, 130, 246, ${0.18})`
              : f < 0.7
                ? `rgba(251, 146, 60, ${0.16})`
                : `rgba(253, 224, 71, ${0.14})`;
          ctx.fill();
        }
        // burner base
        ctx.fillStyle = "rgba(100, 116, 139, 0.85)";
        ctx.fillRect(W / 2 - 8, bottom + 14, 16, 34);
        ctx.fillRect(W / 2 - 34, bottom + 48, 68, 8);
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!props.effects.precipitate) state.current.sediment = 0;
  }, [props.effects.precipitate]);

  useEffect(() => {
    if (props.level <= 0.02) {
      state.current.sediment = 0;
      state.current.grains = [];
      state.current.bubbles = [];
    }
  }, [props.level]);

  return <canvas ref={ref} className="h-full w-full" />;
}
