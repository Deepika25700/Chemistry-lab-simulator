import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  Atom,
  Beaker,
  Droplets,
  FlaskConical,
  Flame,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Waves,
  X,
} from "lucide-react";
import { Shelf } from "@/components/lab/Shelf";
import { BenchCanvas } from "@/components/lab/BenchCanvas";
import { MicroView } from "@/components/lab/MicroView";
import { AnalysisPanel } from "@/components/lab/AnalysisPanel";
import {
  CHALLENGES,
  CHEMICALS,
  findReaction,
  phColor,
  type Chemical,
  type Reaction,
} from "@/lib/chem/data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ChemLab Interactive — Real-Time 2D Chemistry Simulator" },
      {
        name: "description",
        content:
          "Mix acids, bases, metals and indicators on a live virtual bench. Watch real-time fluid physics, pH shifts, precipitates and gas evolution.",
      },
      { property: "og:title", content: "ChemLab Interactive — Real-Time 2D Chemistry Simulator" },
      {
        property: "og:description",
        content:
          "A neon dark-mode virtual chemistry lab: animated glassware, balanced equations, molecular micro-view and lab challenges.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Lab,
});

const DEFAULT_COLOR = "rgba(148, 163, 184, 0.25)";

function beep(freq: number, dur = 0.18, type: OscillatorType = "sine") {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
    setTimeout(() => void ctx.close(), (dur + 0.1) * 1000);
  } catch {
    /* audio unavailable */
  }
}

function Lab() {
  const [contents, setContents] = useState<Chemical[]>([]);
  const [level, setLevel] = useState(0);
  const [temp, setTemp] = useState(22);
  const [ph, setPh] = useState(7);
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [burnerOn, setBurnerOn] = useState(false);
  const [sound, setSound] = useState(true);
  const [mode, setMode] = useState<"free" | "challenge">("free");
  const [microOpen, setMicroOpen] = useState(false);
  const [stripDipped, setStripDipped] = useState(false);
  const [vessel, setVessel] = useState<"beaker" | "flask">("beaker");
  const [stirTick, setStirTick] = useState(0);
  const [sloshTick, setSloshTick] = useState(0);
  const [activeEquipment, setActiveEquipment] = useState<string[]>(["beaker"]);
  const [challengeId, setChallengeId] = useState(CHALLENGES[0]?.id ?? "");
  const [solved, setSolved] = useState<string | null>(null);
  const [alert, setAlert] = useState<Reaction | null>(null);

  const challenge = CHALLENGES.find((c) => c.id === challengeId) ?? CHALLENGES[0];

  const play = useCallback(
    (f: number, d?: number, t?: OscillatorType) => {
      if (sound) beep(f, d, t);
    },
    [sound],
  );

  const liquidColor = useMemo(() => {
    if (reaction) return reaction.liquidColor;
    if (contents.length === 0) return DEFAULT_COLOR;
    const last = contents[contents.length - 1] as Chemical;
    return last.color;
  }, [reaction, contents]);

  // burner heating / passive cooling
  useEffect(() => {
    const id = setInterval(() => {
      setTemp((t) => {
        if (burnerOn) return Math.min(120, t + 2.2);
        return t > 22 ? Math.max(22, t - 0.6) : 22;
      });
    }, 400);
    return () => clearInterval(id);
  }, [burnerOn]);

  const addChemical = useCallback(
    (c: Chemical) => {
      setStripDipped(false);
      setSloshTick((v) => v + 1);
      play(520 + Math.random() * 90, 0.14, "triangle");
      setContents((prev) => {
        const next = prev.some((x) => x.id === c.id) ? prev : [...prev, c];
        const ids = next.map((x) => x.id);
        const r = findReaction(ids) ?? null;
        setReaction(r);
        if (r) {
          setPh(r.resultingPh);
          setTemp((t) => Math.min(140, t + (r.effects.tempDelta ?? 0)));
          setAlert(r);
          play(r.effects.flame ? 120 : 720, 0.35, r.effects.flame ? "sawtooth" : "sine");
        } else {
          const avg = next.reduce((a, x) => a + x.ph, 0) / next.length;
          setPh(Number(avg.toFixed(1)));
        }
        return next;
      });
      setLevel((l) => Math.min(0.86, l + 0.16));
    },
    [play],
  );

  const reset = useCallback(() => {
    setContents([]);
    setReaction(null);
    setAlert(null);
    setLevel(0);
    setPh(7);
    setTemp(22);
    setBurnerOn(false);
    setStripDipped(false);
    setSolved(null);
    play(220, 0.25, "square");
  }, [play]);

  const handleEquipment = useCallback(
    (id: string) => {
      setActiveEquipment((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
      if (id === "burner") setBurnerOn((b) => !b);
      if (id === "beaker") setVessel("beaker");
      if (id === "strip") setStripDipped((s) => !s);
      if (id === "pipette") setLevel((l) => Math.min(0.86, l + 0.06));
      play(400, 0.1, "triangle");
    },
    [play],
  );

  // challenge evaluation
  useEffect(() => {
    if (mode !== "challenge" || !challenge) return;
    if (challenge.check({ ph, temp, lastReactionType: reaction?.type })) {
      setSolved((s) => s ?? challenge.id);
    }
  }, [mode, challenge, ph, temp, reaction]);

  useEffect(() => {
    if (solved) play(880, 0.3, "sine");
  }, [solved, play]);

  useEffect(() => {
    if (!alert) return;
    const id = setTimeout(() => setAlert(null), 5200);
    return () => clearTimeout(id);
  }, [alert]);

  return (
    <TooltipProvider delayDuration={120}>
      <div className="bg-background text-foreground min-h-screen">
        <Toaster />
        {/* Header */}
        <header className="border-border/60 bg-card/40 sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <span className="bg-accent/15 border-accent/40 grid h-9 w-9 place-items-center rounded-lg border">
              <FlaskConical className="text-accent h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display neon-text text-lg leading-none font-bold tracking-wide">
                ChemLab Interactive
              </h1>
              <p className="text-muted-foreground text-[11px]">Real-time 2D reaction simulator</p>
            </div>
          </div>

          <div className="bg-muted/40 border-border/60 ml-auto flex items-center rounded-lg border p-1">
            {(["free", "challenge"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                data-active={mode === m}
                className="data-[active=true]:bg-accent/20 data-[active=true]:text-accent text-muted-foreground rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
              >
                {m === "free" ? "Free Workbench" : "Lab Challenges"}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setSound((s) => !s)}
                  className="border-border/60 bg-muted/40 hover:border-accent/50 grid h-9 w-9 place-items-center rounded-lg border"
                >
                  {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="text-muted-foreground h-4 w-4" />}
                </button>
              </TooltipTrigger>
              <TooltipContent>Sound effects</TooltipContent>
            </Tooltip>
            <Button variant="outline" size="sm" onClick={reset} className="border-border/70">
              <RotateCcw className="mr-1.5 h-4 w-4" /> Reset
            </Button>
          </div>
        </header>

        {/* Body */}
        <main className="grid gap-4 p-4 lg:grid-cols-[290px_minmax(0,1fr)_320px]">
          <div className="h-[520px] lg:h-[calc(100vh-6.5rem)] lg:sticky lg:top-[4.75rem]">
            <Shelf onAddChemical={addChemical} onEquipment={handleEquipment} activeEquipment={activeEquipment} />
          </div>

          {/* Bench */}
          <section className="glass-panel bench-surface relative flex min-h-[600px] flex-col overflow-hidden">
            <div className="border-border/50 flex flex-wrap items-center gap-2 border-b px-4 py-3">
              <Badge className="bg-muted/60 text-muted-foreground border-border/60">
                {vessel === "beaker" ? "Beaker 250mL" : "Erlenmeyer 250mL"}
              </Badge>
              <button
                onClick={() => setVessel((v) => (v === "beaker" ? "flask" : "beaker"))}
                className="text-accent text-xs underline-offset-4 hover:underline"
              >
                swap glassware
              </button>
              <span className="text-muted-foreground ml-auto font-mono text-xs">
                Vol {(level * 250).toFixed(0)} mL · {contents.length} reagent(s)
              </span>
            </div>

            <div
              className="relative min-h-0 flex-1"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData("text/chem");
                const chem = CHEMICALS.find((c) => c.id === id);
                if (chem) addChemical(chem);
              }}
            >
              <BenchCanvas
                targetColor={liquidColor}
                level={level}
                temp={temp}
                effects={reaction?.effects ?? {}}
                burnerOn={burnerOn}
                stirTick={stirTick}
                sloshTick={sloshTick}
                vessel={vessel}
              />

              {/* pH strip */}
              <AnimatePresence>
                {stripDipped && (
                  <motion.div
                    initial={{ y: -60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -60, opacity: 0 }}
                    className="absolute top-8 right-8 flex flex-col items-center gap-2"
                  >
                    <div className="border-border/70 h-28 w-7 overflow-hidden rounded-sm border bg-stone-200">
                      <motion.div
                        className="h-1/2 w-full"
                        animate={{ backgroundColor: phColor(ph) }}
                        transition={{ duration: 0.8 }}
                      />
                    </div>
                    <span className="bg-card/80 border-border/60 rounded-md border px-2 py-1 font-mono text-xs">
                      pH {ph.toFixed(1)}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Reaction alert */}
              <AnimatePresence>
                {alert && (
                  <motion.div
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 24, scale: 0.96 }}
                    className="glass-panel absolute bottom-24 left-1/2 w-[min(420px,90%)] -translate-x-1/2 p-3"
                  >
                    <div className="flex items-start gap-3">
                      <Waves className="text-accent mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="text-accent font-mono text-sm">{alert.equation}</p>
                        <p className="text-muted-foreground mt-1 text-xs">{alert.description}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="border-border/50 flex flex-wrap items-center gap-2 border-t px-4 py-3">
              <Button
                onClick={() => {
                  setBurnerOn((b) => !b);
                  play(300, 0.2, "sawtooth");
                }}
                variant={burnerOn ? "default" : "outline"}
                size="sm"
                className={burnerOn ? "bg-amber-500/90 text-slate-950 hover:bg-amber-500" : "border-border/70"}
              >
                <Flame className="mr-1.5 h-4 w-4" /> {burnerOn ? "Burner ON" : "Add Heat"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-border/70"
                onClick={() => {
                  setLevel((l) => Math.min(0.86, l + 0.1));
                  setSloshTick((v) => v + 1);
                  play(600, 0.15, "triangle");
                }}
              >
                <Droplets className="mr-1.5 h-4 w-4" /> Pour
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-border/70"
                onClick={() => {
                  setStirTick((v) => v + 1);
                  play(420, 0.2, "sine");
                }}
              >
                <Waves className="mr-1.5 h-4 w-4" /> Stir
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-border/70"
                onClick={() => setStripDipped((s) => !s)}
              >
                <Beaker className="mr-1.5 h-4 w-4" /> pH Strip
              </Button>
              <Button variant="destructive" size="sm" onClick={reset} className="ml-auto">
                Drain Bench
              </Button>
            </div>

            {/* Challenge banner */}
            <AnimatePresence>
              {mode === "challenge" && challenge && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-border/50 overflow-hidden border-t"
                >
                  <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <Trophy className="text-accent h-4 w-4" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{challenge.title}</p>
                      <p className="text-muted-foreground text-xs">{challenge.brief}</p>
                    </div>
                    <div className="ml-auto flex gap-1">
                      {CHALLENGES.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => {
                            setChallengeId(c.id);
                            setSolved(null);
                          }}
                          data-active={c.id === challengeId}
                          className="bg-muted/50 data-[active=true]:bg-accent data-[active=true]:text-accent-foreground h-2.5 w-2.5 rounded-full"
                          aria-label={c.title}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <div className="lg:h-[calc(100vh-6.5rem)] lg:sticky lg:top-[4.75rem]">
            <AnalysisPanel
              ph={ph}
              temp={temp}
              reaction={reaction}
              contents={contents.map((c) => c.formula)}
              onOpenMicro={() => {
                setMicroOpen(true);
                toast("Micro-view engaged", { description: "Simulating molecular collisions in real time." });
              }}
            />
          </div>
        </main>

        {/* Micro-view floating panel */}
        <AnimatePresence>
          {microOpen && (
            <motion.div
              drag
              dragMomentum={false}
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="glass-panel fixed right-6 bottom-6 z-40 w-[340px] cursor-grab overflow-hidden active:cursor-grabbing"
            >
              <div className="border-border/60 flex items-center gap-2 border-b px-3 py-2">
                <Atom className="text-accent h-4 w-4" />
                <span className="text-xs tracking-widest uppercase">Micro-View</span>
                <button onClick={() => setMicroOpen(false)} className="text-muted-foreground ml-auto">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="h-48">
                <MicroView species={contents.map((c) => c.id)} temp={temp} reacting={!!reaction} />
              </div>
              <p className="text-muted-foreground px-3 py-2 text-[11px]">
                Kinetic energy scales with bench temperature ({Math.round(temp)}°C).
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success modal + confetti */}
        <AnimatePresence>
          {solved && challenge && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 grid place-items-center bg-background/70 p-4 backdrop-blur-sm"
            >
              {Array.from({ length: 40 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="absolute h-2 w-2 rounded-[2px]"
                  style={{ background: phColor((i * 14) / 40), left: `${(i * 97) % 100}%`, top: "-5%" }}
                  animate={{ y: ["0vh", "105vh"], rotate: [0, 540] }}
                  transition={{ duration: 2.2 + (i % 5) * 0.4, repeat: Infinity, delay: (i % 10) * 0.15 }}
                />
              ))}
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="glass-panel relative w-[min(420px,92vw)] p-6 text-center"
              >
                <Trophy className="text-accent mx-auto h-10 w-10" />
                <h2 className="font-display mt-3 text-xl font-bold">Challenge Complete</h2>
                <p className="text-muted-foreground mt-1 text-sm">{challenge.title} — {challenge.brief}</p>
                <div className="mt-5 flex justify-center gap-2">
                  <Button
                    onClick={() => {
                      const idx = CHALLENGES.findIndex((c) => c.id === challengeId);
                      const next = CHALLENGES[(idx + 1) % CHALLENGES.length];
                      setChallengeId(next?.id ?? challengeId);
                      setSolved(null);
                      reset();
                    }}
                  >
                    Next Challenge
                  </Button>
                  <Button variant="outline" className="border-border/70" onClick={() => setSolved(null)}>
                    Keep Experimenting
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </TooltipProvider>
  );
}
