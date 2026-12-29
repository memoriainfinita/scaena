// Light plot data: luminaires, mounting positions, numbering and the electrical load derived from them.
import { fixtureById, fixtureLabel } from '../library/models.ts';
import { nextId } from './ids.ts';
import { stageCentre } from './stage.ts';
import type { Luminaire, Mount, PlanElement, Show, WorkNote } from './schema.ts';

export const emptyLuminaire = (): Luminaire => ({ mountId: null, unit: null, channel: null, dimmer: null, circuit: null, universe: null, address: null, dmxMode: '', dmxSlots: null, color: '', modelId: null, optic: '', accessories: [], focus: null, notes: '' });

/** The elements that are luminaires, in creation order. */
export const luminaires = (show: Show): PlanElement[] => Object.values(show.elements).filter((e) => e.luminaire);

export const mountList = (show: Show): Mount[] => Object.values(show.mounts).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));

export function addMount(show: Show, init: Pick<Mount, 'kind' | 'name' | 'from' | 'to'> & Partial<Mount>): [Show, Mount] {
  const [id, s] = nextId(show, 'm');
  const m: Mount = { heightMm: 0, maxLoadKg: null, ...init, id };
  return [{ ...s, mounts: { ...s.mounts, [id]: m } }, m];
}

export function updateMount(show: Show, id: string, patch: Partial<Omit<Mount, 'id'>>): Show {
  const m = show.mounts[id];
  return m ? { ...show, mounts: { ...show.mounts, [id]: { ...m, ...patch } } } : show;
}

/** Removes a mount; the luminaires that hung from it stay on the plan, unmounted. */
export function removeMount(show: Show, id: string): Show {
  if (!show.mounts[id]) return show;
  const mounts = Object.fromEntries(Object.entries(show.mounts).filter(([k]) => k !== id));
  const elements = Object.fromEntries(Object.entries(show.elements).map(([k, e]) => [k, e.luminaire?.mountId === id ? { ...e, luminaire: { ...e.luminaire, mountId: null } } : e]));
  return { ...show, mounts, elements };
}

export function updateLuminaire(show: Show, id: string, patch: Partial<Luminaire>): Show {
  const e = show.elements[id];
  if (!e?.luminaire) return show;
  return { ...show, elements: { ...show.elements, [id]: { ...e, luminaire: { ...e.luminaire, ...patch } } } };
}

/** Sets the fixture model; weight and power start from the model's when it has them, and stay as they were when not. */
export function setFixtureModel(show: Show, id: string, model: { id: string; weightKg: number | null; powerW: number | null; modes?: [string, number][] } | null): Show {
  const e = show.elements[id];
  if (!e?.luminaire) return show;
  const next: PlanElement = { ...e, luminaire: { ...e.luminaire, modelId: model?.id ?? null, dmxMode: model?.modes?.[0]?.[0] ?? '', dmxSlots: null } };
  if (model) {
    if (model.weightKg !== null) next.weightKg = model.weightKg;
    if (model.powerW !== null) next.powerW = model.powerW;
  }
  return { ...show, elements: { ...show.elements, [id]: next } };
}

/** The luminaires by mount (in the order the mounts were created), then from left to right and back to front. */
export function rigOrder(show: Show): PlanElement[] {
  const mountIndex = new Map(mountList(show).map((m, i) => [m.id, i]));
  return luminaires(show).sort((a, b) => {
    const ma = a.luminaire!.mountId === null ? Infinity : (mountIndex.get(a.luminaire!.mountId!) ?? Infinity);
    const mb = b.luminaire!.mountId === null ? Infinity : (mountIndex.get(b.luminaire!.mountId!) ?? Infinity);
    return ma - mb || a.x - b.x || a.y - b.y;
  });
}

/** Numbers the luminaires 1..n by mount (in the order the mounts were created) and then from left to right and back to front. */
export function autoNumber(show: Show): Show {
  let s = show;
  rigOrder(show).forEach((e, i) => (s = updateLuminaire(s, e.id, { unit: i + 1 })));
  return s;
}

export interface MountStat {
  mountId: string | null;
  count: number;
  weightKg: number;
  powerW: number;
  maxLoadKg: number | null;
  overloaded: boolean;
}

/** Count, weight and power per mount, plus the unmounted ones last. Empty weights count as zero. */
export function mountStats(show: Show): MountStat[] {
  const rows: MountStat[] = mountList(show).map((m) => ({ mountId: m.id, count: 0, weightKg: 0, powerW: 0, maxLoadKg: m.maxLoadKg, overloaded: false }));
  const none: MountStat = { mountId: null, count: 0, weightKg: 0, powerW: 0, maxLoadKg: null, overloaded: false };
  for (const e of luminaires(show)) {
    const row = rows.find((r) => r.mountId === e.luminaire!.mountId) ?? none;
    row.count++;
    row.weightKg += e.weightKg ?? 0;
    row.powerW += e.powerW ?? 0;
  }
  for (const r of rows) r.overloaded = r.maxLoadKg !== null && r.weightKg > r.maxLoadKg;
  return none.count > 0 ? [...rows, none] : rows;
}

export interface CircuitLoad {
  circuit: number;
  count: number;
  powerW: number;
  amps: number;
  phase: number | null;
}

const amps = (w: number, voltage: number) => (voltage > 0 ? Math.round((w / voltage) * 100) / 100 : 0);

/** Load per circuit number used by the luminaires, with the phase the user assigned to it. */
export function circuitLoads(show: Show): CircuitLoad[] {
  const byCircuit = new Map<number, { count: number; powerW: number }>();
  for (const e of luminaires(show)) {
    const c = e.luminaire!.circuit;
    if (c === null) continue;
    const row = byCircuit.get(c) ?? { count: 0, powerW: 0 };
    row.count++;
    row.powerW += e.powerW ?? 0;
    byCircuit.set(c, row);
  }
  return [...byCircuit.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([circuit, r]) => ({ circuit, count: r.count, powerW: r.powerW, amps: amps(r.powerW, show.region.voltage), phase: show.electrical.circuits.find((x) => x.number === circuit)?.phase ?? null }));
}

export interface DimmerLoad {
  dimmer: number;
  count: number;
  powerW: number;
  maxW: number | null;
  overloaded: boolean;
}

export function dimmerLoads(show: Show): DimmerLoad[] {
  const byDimmer = new Map<number, { count: number; powerW: number }>();
  for (const e of luminaires(show)) {
    const d = e.luminaire!.dimmer;
    if (d === null) continue;
    const row = byDimmer.get(d) ?? { count: 0, powerW: 0 };
    row.count++;
    row.powerW += e.powerW ?? 0;
    byDimmer.set(d, row);
  }
  return [...byDimmer.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([dimmer, r]) => {
      const maxW = show.electrical.dimmers.find((x) => x.number === dimmer)?.maxW ?? null;
      return { dimmer, count: r.count, powerW: r.powerW, maxW, overloaded: maxW !== null && r.powerW > maxW };
    });
}

export interface PhaseLoad {
  phase: number | null;
  powerW: number;
  amps: number;
}

/** The equipment that is not a light and has a power draw, in creation order. */
export const powered = (show: Show): PlanElement[] => Object.values(show.elements).filter((e) => !e.luminaire && (e.powerW ?? 0) > 0);

/** Power per phase: the lights through their circuits, the other equipment through its own phase. What has no phase is grouped under null. */
export function phaseLoads(show: Show): PhaseLoad[] {
  const by = new Map<number | null, number>();
  for (const c of circuitLoads(show)) by.set(c.phase, (by.get(c.phase) ?? 0) + c.powerW);
  for (const e of powered(show)) by.set(e.phase ?? null, (by.get(e.phase ?? null) ?? 0) + e.powerW!);
  return [...by.entries()].sort((a, b) => (a[0] ?? Infinity) - (b[0] ?? Infinity)).map(([phase, powerW]) => ({ phase, powerW, amps: amps(powerW, show.region.voltage) }));
}

export function setCircuitPhase(show: Show, circuit: number, phase: number | null): Show {
  const existing = show.electrical.circuits.find((c) => c.number === circuit);
  if (existing) return { ...show, electrical: { ...show.electrical, circuits: show.electrical.circuits.map((c) => (c === existing ? { ...c, phase } : c)) } };
  const [id, s] = nextId(show, 'ci');
  return { ...s, electrical: { ...s.electrical, circuits: [...s.electrical.circuits, { id, number: circuit, phase }] } };
}

export function setDimmerMax(show: Show, number: number, maxW: number | null): Show {
  const existing = show.electrical.dimmers.find((d) => d.number === number);
  if (existing) return { ...show, electrical: { ...show.electrical, dimmers: show.electrical.dimmers.map((d) => (d === existing ? { ...d, maxW } : d)) } };
  const [id, s] = nextId(show, 'di');
  return { ...s, electrical: { ...s.electrical, dimmers: [...s.electrical.dimmers, { id, number, maxW }] } };
}

/** The breaker of phase `phase` (named L1, L2, L3), in amps; null clears it. */
export function setPhaseBreaker(show: Show, phase: number, breakerA: number | null): Show {
  const name = `L${phase}`;
  const existing = show.electrical.phases.find((p) => p.name === name);
  if (existing) return { ...show, electrical: { ...show.electrical, phases: show.electrical.phases.map((p) => (p === existing ? { ...p, breakerA } : p)) } };
  const [id, s] = nextId(show, 'ph');
  return { ...s, electrical: { ...s.electrical, phases: [...s.electrical.phases, { id, name, breakerA }] } };
}

/**
 * PAR lamps named by their code, widest angle in degrees (docs/research/generic-fixtures-2026-12-10.md). The PAR 64
 * codes are Osram 64737 to 64739 (CP62 is 25° by 12°); VNSP, NSP and MFL on a PAR 64 are those lamps. NSP, MFL and WFL
 * on a PAR 56 are Osram aluPAR 56 at 230/240 V. A WFL on a PAR 64 has no source here and says nothing.
 */
const PAR64_LAMPS: [RegExp, number][] = [
  [/\b(cp\s*60|vnsp)\b/i, 11],
  [/\b(cp\s*61|nsp)\b/i, 12],
  [/\b(cp\s*62|mfl)\b/i, 25],
];
const PAR56_LAMPS: [RegExp, number][] = [
  [/\bvnsp\b/i, 12],
  [/\bnsp\b/i, 12],
  [/\bmfl\b/i, 17],
  [/\bwfl\b/i, 25],
];

/** Numbers joined as a range and closed by a degree sign: "26°", "25/50°", "15° - 30°", "12,5-30 º". */
const ANGLE = /\d+(?:[.,]\d+)?(?:\s*[°º]?\s*[-–/]\s*\d+(?:[.,]\d+)?)*\s*[°º]/g;
const BARE_ANGLE = /^\s*\d+(?:[.,]\d+)?(?:\s*[-–/]\s*\d+(?:[.,]\d+)?)*\s*$/;

/**
 * The widest angle a text names, in degrees: "25/50°" is 50, "CP62" is 25; null when it names none. A number is an angle
 * when it carries the degree sign, alone or closing a range, or when the text is nothing but the number or the range: "150mm",
 * "750 W" and "6x9" are not angles. `par56` reads the lamp codes NSP, MFL and WFL as PAR 56 lamps instead of PAR 64 ones.
 */
export function opticDegrees(text: string, par56 = false): number | null {
  const lamp = (par56 ? PAR56_LAMPS : PAR64_LAMPS).find(([re]) => re.test(text));
  if (lamp) return lamp[1];
  if (!par56 && /\bwfl\b/i.test(text)) return null;
  const marked = text.match(ANGLE) ?? (BARE_ANGLE.test(text) ? [text] : []);
  const nums = marked.flatMap((x) => x.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.'))).filter((n) => n > 0 && n <= 180);
  return nums.length > 0 ? Math.max(...nums) : null;
}

/** How a luminaire is asked for: its model and its optic, "Recorte zoom 750 W 25-50° · 25/50°"; either alone; or empty. */
export function instrumentText(el: PlanElement, lang: 'es' | 'en'): string {
  const f = el.luminaire?.modelId ? fixtureById(el.luminaire.modelId) : undefined;
  return [f ? fixtureLabel(f, lang) : '', el.luminaire?.optic ?? ''].filter(Boolean).join(' · ');
}

/** The lens angle of a luminaire in degrees: its own optic first, then its model's beam; null when neither says. */
export function beamDegrees(el: PlanElement): number | null {
  const f = el.luminaire?.modelId ? fixtureById(el.luminaire.modelId) : undefined;
  const optic = el.luminaire?.optic ?? '';
  const own = optic ? opticDegrees(optic, f?.id === 'generic.par56' || /\b56\b/.test(optic)) : null;
  if (own !== null) return own;
  return f ? opticDegrees(f.beam) : null;
}

/** Where a luminaire points by default when the user asks for a focus point: the middle of the stage. */
export function defaultFocus(show: Show): { x: number; y: number } {
  const c = stageCentre(show);
  return { x: Math.round(c.x), y: Math.round(c.y) };
}

/** Work notes: the to-do list of the light plot (refocus this, swap that colour), optionally tied to an element. */
export function addWorkNote(show: Show, text: string, refId: string | null = null): [Show, WorkNote] {
  const [id, s] = nextId(show, 'wn');
  const note: WorkNote = { id, text: text.slice(0, 2000), done: false, refId: refId && show.elements[refId] ? refId : null };
  return [{ ...s, workNotes: [...s.workNotes, note] }, note];
}

export function updateWorkNote(show: Show, id: string, patch: Partial<Omit<WorkNote, 'id'>>): Show {
  return { ...show, workNotes: show.workNotes.map((n) => (n.id === id ? { ...n, ...patch, text: patch.text === undefined ? n.text : patch.text.slice(0, 2000) } : n)) };
}

/** Where a luminaire sits on the magic sheet: its own position when the user has moved it, else its place on the plan. */
export const magicPosition = (show: Show, e: PlanElement): { x: number; y: number } => show.magicLayout[e.id] ?? { x: e.x, y: e.y };

/** Moves a luminaire on the magic sheet only, rounded to 10 mm; the plan is untouched. */
export function setMagicPosition(show: Show, id: string, p: { x: number; y: number }): Show {
  if (!show.elements[id]?.luminaire) return show;
  return { ...show, magicLayout: { ...show.magicLayout, [id]: { x: Math.round(p.x / 10) * 10, y: Math.round(p.y / 10) * 10 } } };
}

export const resetMagicLayout = (show: Show): Show => (Object.keys(show.magicLayout).length === 0 ? show : { ...show, magicLayout: {} });

export const removeWorkNote =(show: Show, id: string): Show => ({ ...show, workNotes: show.workNotes.filter((n) => n.id !== id) });

export interface RiggingGroup {
  mount: Mount | null;
  /** Instruments hung there, left to right as seen from the audience. */
  lights: PlanElement[];
  weightKg: number;
  powerW: number;
}

/** The hanging plot: the instruments of each mounting position in hanging order, with the totals a rigger reads. */
export function riggingPlan(show: Show): RiggingGroup[] {
  const lum = luminaires(show);
  const groups: RiggingGroup[] = mountList(show).map((m) => ({ mount: m, lights: lum.filter((e) => e.luminaire!.mountId === m.id), weightKg: 0, powerW: 0 }));
  const loose = lum.filter((e) => !e.luminaire!.mountId || !show.mounts[e.luminaire!.mountId]);
  if (loose.length > 0) groups.push({ mount: null, lights: loose, weightKg: 0, powerW: 0 });
  for (const g of groups) {
    // Left to right from the audience on a horizontal position; a side tower or boom runs along the other axis.
    const vertical = g.mount !== null && Math.abs(g.mount.to.y - g.mount.from.y) > Math.abs(g.mount.to.x - g.mount.from.x);
    g.lights.sort((a, b) => (vertical ? a.y - b.y || a.x - b.x : a.x - b.x || a.y - b.y) || a.id.localeCompare(b.id, 'en', { numeric: true }));
    g.weightKg = g.lights.reduce((a, e) => a + (e.weightKg ?? 0), 0);
    g.powerW = g.lights.reduce((a, e) => a + (e.powerW ?? 0), 0);
  }
  return groups.filter((g) => g.lights.length > 0 || g.mount !== null);
}
