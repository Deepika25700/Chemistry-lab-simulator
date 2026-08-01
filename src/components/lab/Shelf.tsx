import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Beaker, Droplets, FlaskConical, Flame, Search, TestTube, Thermometer, Sparkles } from "lucide-react";
import { CHEMICALS, EQUIPMENT, type Category, type Chemical } from "@/lib/chem/data";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";

const TABS: { id: Category; label: string }[] = [
  { id: "solutions", label: "Solutions" },
  { id: "solids", label: "Solids" },
  { id: "indicators", label: "Indicators" },
  { id: "equipment", label: "Equipment" },
];

const EQ_ICON = {
  beaker: Beaker,
  pipette: Droplets,
  flame: Flame,
  thermometer: Thermometer,
  strip: TestTube,
};

type Props = {
  onAddChemical: (c: Chemical) => void;
  onEquipment: (id: string) => void;
  activeEquipment: string[];
};

export function Shelf({ onAddChemical, onEquipment, activeEquipment }: Props) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Category>("solutions");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHEMICALS.filter(
      (c) =>
        c.category === tab &&
        (q === "" || c.name.toLowerCase().includes(q) || c.formula.toLowerCase().includes(q)),
    );
  }, [query, tab]);

  const equipment = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EQUIPMENT.filter((e) => q === "" || e.name.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="glass-panel flex h-full flex-col overflow-hidden">
      <div className="border-b border-border/60 p-4">
        <h2 className="font-display text-sm tracking-[0.22em] text-accent uppercase">Reagent Shelf</h2>
        <div className="relative mt-3">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reagents…"
            className="bg-input/40 border-border/70 pl-9"
          />
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Category)} className="flex min-h-0 flex-1 flex-col">
        <TabsList className="bg-muted/40 m-3 grid grid-cols-4">
          {TABS.map((t) => (
            <TabsTrigger key={t.id} value={t.id} className="text-[11px]">
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <ScrollArea className="min-h-0 flex-1 px-3 pb-4">
          {TABS.filter((t) => t.id !== "equipment").map((t) => (
            <TabsContent key={t.id} value={t.id} className="mt-0 space-y-2">
              {filtered.map((c, i) => (
                <Tooltip key={c.id}>
                  <TooltipTrigger asChild>
                    <motion.button
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.035 }}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.97 }}
                      draggable
                      onDragStart={(ev) => {
                        (ev as unknown as DragEvent).dataTransfer?.setData("text/chem", c.id);
                      }}
                      onClick={() => onAddChemical(c)}
                      className="reagent-card group w-full"
                    >
                      <span
                        className="h-9 w-9 shrink-0 rounded-md border border-white/15"
                        style={{ background: c.color, boxShadow: `0 0 18px ${c.color}` }}
                      />
                      <span className="min-w-0 flex-1 text-left">
                        <span className="block truncate text-sm font-medium">{c.name}</span>
                        <span className="text-muted-foreground block font-mono text-xs">{c.formula}</span>
                      </span>
                      <Sparkles className="text-accent h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
                    </motion.button>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="max-w-56">
                    <p className="font-mono text-xs">{c.formula}</p>
                    <p className="text-xs">State: {c.state} · pH {c.ph}</p>
                    <p className="text-destructive text-xs">⚠ {c.hazard}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
              {filtered.length === 0 && (
                <p className="text-muted-foreground p-4 text-center text-xs">No reagents match.</p>
              )}
            </TabsContent>
          ))}

          <TabsContent value="equipment" className="mt-0 space-y-2">
            {equipment.map((e, i) => {
              const Icon = EQ_ICON[e.icon] ?? FlaskConical;
              const active = activeEquipment.includes(e.id);
              return (
                <Tooltip key={e.id}>
                  <TooltipTrigger asChild>
                    <motion.button
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.035 }}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onEquipment(e.id)}
                      data-active={active}
                      className="reagent-card w-full data-[active=true]:border-accent/70 data-[active=true]:bg-accent/10"
                    >
                      <span className="bg-muted/60 grid h-9 w-9 shrink-0 place-items-center rounded-md">
                        <Icon className="text-accent h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1 text-left">
                        <span className="block truncate text-sm font-medium">{e.name}</span>
                        <span className="text-muted-foreground block text-xs">{e.detail}</span>
                      </span>
                    </motion.button>
                  </TooltipTrigger>
                  <TooltipContent side="right">{e.detail}</TooltipContent>
                </Tooltip>
              );
            })}
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
