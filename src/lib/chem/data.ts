export type Category = "solutions" | "solids" | "indicators" | "equipment";

export type Chemical = {
  id: string;
  name: string;
  formula: string;
  category: Category;
  color: string; // rgba added to beaker
  ph: number;
  state: "Aqueous" | "Solid" | "Liquid" | "Tool";
  hazard: string;
};

export const CHEMICALS: Chemical[] = [
  // Solutions / acids / bases
  {
    id: "HCl",
    name: "Hydrochloric Acid",
    formula: "HCl",
    category: "solutions",
    color: "rgba(255, 244, 214, 0.55)",
    ph: 1,
    state: "Aqueous",
    hazard: "Corrosive — causes severe burns",
  },
  {
    id: "NaOH",
    name: "Sodium Hydroxide",
    formula: "NaOH",
    category: "solutions",
    color: "rgba(226, 245, 255, 0.5)",
    ph: 13,
    state: "Aqueous",
    hazard: "Caustic — attacks skin and eyes",
  },
  {
    id: "H2O",
    name: "Distilled Water",
    formula: "H₂O",
    category: "solutions",
    color: "rgba(200, 235, 255, 0.35)",
    ph: 7,
    state: "Liquid",
    hazard: "None — inert solvent",
  },
  {
    id: "CuSO4",
    name: "Copper(II) Sulfate",
    formula: "CuSO₄",
    category: "solutions",
    color: "rgba(0, 150, 255, 0.65)",
    ph: 4,
    state: "Aqueous",
    hazard: "Irritant — harmful to aquatic life",
  },
  {
    id: "H2SO4",
    name: "Sulfuric Acid",
    formula: "H₂SO₄",
    category: "solutions",
    color: "rgba(255, 236, 190, 0.6)",
    ph: 0.5,
    state: "Aqueous",
    hazard: "Highly corrosive & dehydrating",
  },
  // Solids / metals
  {
    id: "Na",
    name: "Sodium Metal",
    formula: "Na",
    category: "solids",
    color: "rgba(220, 226, 232, 0.7)",
    ph: 12,
    state: "Solid",
    hazard: "Water-reactive — explosive H₂ release",
  },
  {
    id: "Mg",
    name: "Magnesium Ribbon",
    formula: "Mg",
    category: "solids",
    color: "rgba(226, 230, 235, 0.6)",
    ph: 8,
    state: "Solid",
    hazard: "Flammable — brilliant white flame",
  },
  {
    id: "CaCO3",
    name: "Limestone Chips",
    formula: "CaCO₃",
    category: "solids",
    color: "rgba(245, 245, 240, 0.55)",
    ph: 8,
    state: "Solid",
    hazard: "Dust irritant",
  },
  {
    id: "Zn",
    name: "Zinc Granules",
    formula: "Zn",
    category: "solids",
    color: "rgba(205, 214, 222, 0.6)",
    ph: 7,
    state: "Solid",
    hazard: "Flammable dust",
  },
  // Indicators
  {
    id: "Phenolphthalein",
    name: "Phenolphthalein",
    formula: "C₂₀H₁₄O₄",
    category: "indicators",
    color: "rgba(255, 255, 255, 0.3)",
    ph: 7,
    state: "Liquid",
    hazard: "Flammable solvent base",
  },
  {
    id: "Litmus",
    name: "Litmus Solution",
    formula: "Azolitmin",
    category: "indicators",
    color: "rgba(150, 130, 200, 0.4)",
    ph: 7,
    state: "Liquid",
    hazard: "Low hazard",
  },
  {
    id: "MethylOrange",
    name: "Methyl Orange",
    formula: "C₁₄H₁₄N₃NaO₃S",
    category: "indicators",
    color: "rgba(255, 160, 60, 0.5)",
    ph: 7,
    state: "Liquid",
    hazard: "Harmful if swallowed",
  },
];

export type Equipment = {
  id: string;
  name: string;
  detail: string;
  icon: "beaker" | "pipette" | "flame" | "thermometer" | "strip";
};

export const EQUIPMENT: Equipment[] = [
  { id: "beaker", name: "Beaker 250mL", detail: "Borosilicate glass vessel", icon: "beaker" },
  { id: "pipette", name: "Pipette", detail: "Adds 10mL per squeeze", icon: "pipette" },
  { id: "burner", name: "Bunsen Burner", detail: "Toggles heat under the bench", icon: "flame" },
  { id: "thermometer", name: "Thermometer", detail: "Reads bench temperature", icon: "thermometer" },
  { id: "strip", name: "pH Strip", detail: "Dip to sample acidity", icon: "strip" },
];

export type Reaction = {
  reactants: string[];
  products: string;
  equation: string;
  steps: string[];
  type: string;
  liquidColor: string;
  effects: {
    bubbles?: boolean;
    precipitate?: boolean;
    smoke?: boolean;
    flame?: boolean;
    precipitateColor?: string;
    bubbleDensity?: "low" | "high";
    tempDelta?: number;
  };
  resultingPh: number;
  description: string;
};

export const REACTIONS: Reaction[] = [
  {
    reactants: ["HCl", "NaOH"],
    products: "NaCl + H2O",
    equation: "HCl + NaOH → NaCl + H₂O",
    steps: ["HCl → H⁺ + Cl⁻", "NaOH → Na⁺ + OH⁻", "H⁺ + OH⁻ → H₂O", "HCl + NaOH → NaCl + H₂O"],
    type: "Neutralization",
    liquidColor: "rgba(220, 240, 255, 0.6)",
    effects: { bubbles: false, precipitate: false, smoke: false, tempDelta: 15 },
    resultingPh: 7,
    description: "Exothermic acid-base neutralization forming salt water.",
  },
  {
    reactants: ["Na", "H2O"],
    products: "NaOH + H2 ↑",
    equation: "2Na + 2H₂O → 2NaOH + H₂ ↑",
    steps: ["Na → Na⁺ + e⁻", "2H₂O + 2e⁻ → 2OH⁻ + H₂ ↑", "2Na + 2H₂O → 2NaOH + H₂ ↑"],
    type: "Redox / Violent",
    liquidColor: "rgba(200, 230, 255, 0.7)",
    effects: { bubbles: true, flame: true, smoke: true, tempDelta: 60 },
    resultingPh: 13,
    description: "Sodium reacts vigorously with water releasing flammable Hydrogen gas.",
  },
  {
    reactants: ["CuSO4", "NaOH"],
    products: "Cu(OH)2 ↓ + Na2SO4",
    equation: "CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄",
    steps: ["Cu²⁺ + 2OH⁻ → Cu(OH)₂ ↓", "Na⁺ + SO₄²⁻ → Na₂SO₄", "CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄"],
    type: "Precipitation",
    liquidColor: "rgba(0, 150, 255, 0.8)",
    effects: { precipitateColor: "#0055ff", precipitate: true, tempDelta: 4 },
    resultingPh: 9,
    description: "Forms a bright blue gelatinous precipitate of Copper(II) hydroxide.",
  },
  {
    reactants: ["HCl", "CaCO3"],
    products: "CaCl2 + H2O + CO2 ↑",
    equation: "CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂ ↑",
    steps: ["CaCO₃ + 2H⁺ → Ca²⁺ + H₂CO₃", "H₂CO₃ → H₂O + CO₂ ↑", "CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂ ↑"],
    type: "Gas Evolution",
    liquidColor: "rgba(240, 240, 240, 0.5)",
    effects: { bubbles: true, bubbleDensity: "high", tempDelta: 6 },
    resultingPh: 5,
    description: "Effervescence! Carbon dioxide gas bubbles rapidly escape.",
  },
  {
    reactants: ["Phenolphthalein", "NaOH"],
    products: "Base Indicator Complex",
    equation: "Ind + OH⁻ → Pink Complex",
    steps: ["Ind (colourless) + OH⁻", "Ring opening → quinoid form", "Ind + OH⁻ → Pink Complex"],
    type: "pH Indicator",
    liquidColor: "rgba(236, 72, 153, 0.85)",
    effects: {},
    resultingPh: 11,
    description: "Phenolphthalein turns vivid magenta/pink in basic solutions.",
  },
  {
    reactants: ["HCl", "Zn"],
    products: "ZnCl2 + H2 ↑",
    equation: "Zn + 2HCl → ZnCl₂ + H₂ ↑",
    steps: ["Zn → Zn²⁺ + 2e⁻", "2H⁺ + 2e⁻ → H₂ ↑", "Zn + 2HCl → ZnCl₂ + H₂ ↑"],
    type: "Single Displacement",
    liquidColor: "rgba(225, 235, 240, 0.6)",
    effects: { bubbles: true, bubbleDensity: "high", tempDelta: 20 },
    resultingPh: 4,
    description: "Zinc displaces hydrogen from the acid, fizzing steadily.",
  },
  {
    reactants: ["Mg", "H2O"],
    products: "Mg(OH)2 + H2 ↑",
    equation: "Mg + 2H₂O → Mg(OH)₂ + H₂ ↑",
    steps: ["Mg → Mg²⁺ + 2e⁻", "2H₂O + 2e⁻ → 2OH⁻ + H₂ ↑", "Mg + 2H₂O → Mg(OH)₂ + H₂ ↑"],
    type: "Redox",
    liquidColor: "rgba(230, 238, 245, 0.6)",
    effects: { bubbles: true, precipitate: true, precipitateColor: "#dfe7ee", tempDelta: 10 },
    resultingPh: 10,
    description: "Slow reaction producing a milky magnesium hydroxide suspension.",
  },
  {
    reactants: ["Litmus", "HCl"],
    products: "Acid Indicator Complex",
    equation: "Ind + H⁺ → Red Complex",
    steps: ["Ind (violet) + H⁺", "Protonation of azolitmin", "Ind + H⁺ → Red Complex"],
    type: "pH Indicator",
    liquidColor: "rgba(239, 68, 68, 0.75)",
    effects: {},
    resultingPh: 2,
    description: "Litmus turns red in acidic solution — the classic school test.",
  },
];

export type Challenge = {
  id: string;
  title: string;
  brief: string;
  check: (s: { ph: number; lastReactionType: string | undefined; temp: number }) => boolean;
};

export const CHALLENGES: Challenge[] = [
  {
    id: "neutralize",
    title: "Perfect Neutralization",
    brief: "Neutralize hydrochloric acid with a base until the bench reads pH 7.",
    check: (s) => s.lastReactionType === "Neutralization" && Math.abs(s.ph - 7) < 0.6,
  },
  {
    id: "co2",
    title: "Make it Fizz",
    brief: "Produce CO₂ gas by attacking limestone chips with an acid.",
    check: (s) => s.lastReactionType === "Gas Evolution",
  },
  {
    id: "precipitate",
    title: "Blue Snowfall",
    brief: "Create a copper(II) hydroxide precipitate.",
    check: (s) => s.lastReactionType === "Precipitation",
  },
  {
    id: "boil",
    title: "Reach Boiling Point",
    brief: "Heat the bench contents to 100°C using the Bunsen burner.",
    check: (s) => s.temp >= 100,
  },
];

type Stop = { p: number; c: [number, number, number] };

export function phColor(ph: number): string {
  const stops: Stop[] = [
    { p: 0, c: [214, 40, 40] },
    { p: 3, c: [244, 140, 6] },
    { p: 5, c: [250, 219, 20] },
    { p: 7, c: [82, 183, 136] },
    { p: 9, c: [42, 157, 216] },
    { p: 11, c: [63, 55, 201] },
    { p: 14, c: [90, 24, 154] },
  ];
  let a: Stop = { p: 0, c: [214, 40, 40] };
  let b: Stop = { p: 14, c: [90, 24, 154] };
  for (let i = 0; i < stops.length - 1; i++) {
    const s1 = stops[i] as Stop;
    const s2 = stops[i + 1] as Stop;
    if (ph >= s1.p && ph <= s2.p) {
      a = s1;
      b = s2;
      break;
    }
  }
  const t = b.p === a.p ? 0 : (ph - a.p) / (b.p - a.p);
  const mix = (i: 0 | 1 | 2) => Math.round(a.c[i] + (b.c[i] - a.c[i]) * t);
  return `rgb(${mix(0)}, ${mix(1)}, ${mix(2)})`;
}


export function findReaction(ids: string[]): Reaction | undefined {
  return REACTIONS.find((r) => r.reactants.every((x) => ids.includes(x)));
}
