import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Atom, FlaskConical, Snowflake, ThermometerSun } from "lucide-react";
import { phColor, type Reaction } from "@/lib/chem/data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Props = {
  ph: number;
  temp: number;
  reaction: Reaction | null;
  contents: string[];
  onOpenMicro: () => void;
};

export function AnalysisPanel({ ph, temp, reaction, contents, onOpenMicro }: Props) {
  const exo = (reaction?.effects.tempDelta ?? 0) > 8;
  const endo = (reaction?.effects.tempDelta ?? 0) < 0;

  return (
    <div className="glass-panel flex h-full flex-col gap-4 overflow-y-auto p-4">
      <div>
        <h2 className="font-display text-sm tracking-[0.22em] text-accent uppercase">Reaction Analysis</h2>
        <p className="text-muted-foreground mt-1 text-xs">Live diagnostics from the bench sensors</p>
      </div>

      {/* Equation */}
      <div className="rounded-xl border border-border/60 bg-card/50 p-3">
        <p className="text-muted-foreground text-[11px] tracking-widest uppercase">Balanced Equation</p>
        <AnimatePresence mode="wait">
          {reaction ? (
            <motion.div
              key={reaction.equation}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-2 space-y-1.5"
            >
              {reaction.steps.map((s, i) => (
                <motion.p
                  key={s}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: i === reaction.steps.length - 1 ? 1 : 0.55, x: 0 }}
                  transition={{ delay: 0.25 * i }}
                  className={
                    i === reaction.steps.length - 1
                      ? "text-accent font-mono text-sm font-semibold"
                      : "text-foreground font-mono text-xs"
                  }
                >
                  {s}
                </motion.p>
              ))}
            </motion.div>
          ) : (
            <p key="idle" className="text-muted-foreground mt-2 font-mono text-xs">
              {contents.length ? `${contents.join(" + ")} — no reaction` : "Awaiting reagents…"}
            </p>
          )}
        </AnimatePresence>
      </div>

      {/* pH meter */}
      <div className="rounded-xl border border-border/60 bg-card/50 p-3">
        <div className="flex items-baseline justify-between">
          <p className="text-muted-foreground text-[11px] tracking-widest uppercase">pH Level</p>
          <span className="font-mono text-lg font-bold" style={{ color: phColor(ph) }}>
            {ph.toFixed(1)}
          </span>
        </div>
        <div className="ph-scale mt-2 h-3 w-full rounded-full">
          <motion.div
            className="relative -top-0.5 h-4 w-1.5 rounded-full bg-foreground shadow-lg"
            animate={{ marginLeft: `calc(${(ph / 14) * 100}% - 3px)` }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
          />
        </div>
        <div className="text-muted-foreground mt-1 flex justify-between text-[10px]">
          <span>0 Acidic</span>
          <span>7 Neutral</span>
          <span>14 Basic</span>
        </div>
      </div>

      {/* Temperature + thermo state */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border/60 bg-card/50 p-3">
          <p className="text-muted-foreground text-[11px] tracking-widest uppercase">Temp</p>
          <p className="text-foreground mt-1 font-mono text-2xl font-bold">{Math.round(temp)}°C</p>
          <div className="bg-muted/60 mt-2 h-1.5 overflow-hidden rounded-full">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500"
              animate={{ width: `${Math.min(100, (temp / 120) * 100)}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/50 p-3">
          <p className="text-muted-foreground text-[11px] tracking-widest uppercase">Thermo</p>
          <div className="mt-2 flex items-center gap-2">
            {exo ? (
              <ThermometerSun className="h-5 w-5 text-amber-400" />
            ) : endo ? (
              <Snowflake className="h-5 w-5 text-sky-300" />
            ) : (
              <FlaskConical className="text-muted-foreground h-5 w-5" />
            )}
            <span className="text-sm font-medium">{exo ? "Exothermic" : endo ? "Endothermic" : "Stable"}</span>
          </div>
        </div>
      </div>

      <Button variant="outline" onClick={onOpenMicro} className="border-accent/50 bg-accent/15 text-accent font-medium hover:bg-accent/25 hover:text-accent">
        <Atom className="mr-2 h-4 w-4" /> Open Micro-View
      </Button>

      {/* Safety / notes */}
      <div className="rounded-xl border border-border/60 bg-card/50 p-3">
        <p className="text-muted-foreground text-[11px] tracking-widest uppercase">Safety & Notes</p>
        <AnimatePresence mode="wait">
          <motion.div
            key={reaction?.type ?? "none"}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 space-y-2"
          >
            {reaction ? (
              <>
                <Badge className="bg-accent/15 text-accent border-accent/40">{reaction.type}</Badge>
                <p className="text-muted-foreground text-xs leading-relaxed">{reaction.description}</p>
                {(reaction.effects.flame || reaction.effects.smoke) && (
                  <p className="text-destructive flex gap-1.5 text-xs">
                    <AlertTriangle className="h-4 w-4 shrink-0" /> Violent reaction — use a fume hood and shield.
                  </p>
                )}
              </>
            ) : (
              <p className="text-muted-foreground text-xs leading-relaxed">
                Always add acid to water, never the reverse. Goggles on at all times.
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
