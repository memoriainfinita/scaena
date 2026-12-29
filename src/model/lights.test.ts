import { describe, expect, test } from 'vitest';
import { PACKAGES, packageById } from '../library/packages.ts';
import { showFromPackage } from '../library/apply.ts';
import { itemById } from '../library/items.ts';
import { powered, addMount, autoNumber, beamDegrees, defaultFocus, circuitLoads, dimmerLoads, emptyLuminaire, luminaires, mountStats, opticDegrees, phaseLoads, removeMount, setCircuitPhase, setDimmerMax, setFixtureModel, updateLuminaire, updateMount } from './lights.ts';
import { newShow } from './new.ts';
import { addElement } from './ops.ts';
import type { Show } from './schema.ts';

function plot(): [Show, string[]] {
  let show = newShow('t');
  const ids: string[] = [];
  for (const [x, y] of [[3000, 1000], [1000, 1000], [2000, 3000]] as const) {
    const [s, e] = addElement(show, { type: { id: 'light.ellipsoidal', version: 1 }, x, y, layerId: 'l-lights', luminaire: emptyLuminaire(), powerW: 750, weightKg: 6.8 });
    show = s;
    ids.push(e.id);
  }
  return [show, ids];
}

describe('mounts', () => {
  test('add, edit and remove; removing leaves the luminaires on the plan, unmounted', () => {
    const [start, ids] = plot();
    let show = start;
    const [s_m, m] = addMount(show, { kind: 'bar', name: 'Vara 1', from: { x: 0, y: 1000 }, to: { x: 4000, y: 1000 }, heightMm: 5000 });
    show = s_m;
    show = updateMount(show, m.id, { maxLoadKg: 100 });
    show = updateLuminaire(show, ids[0]!, { mountId: m.id });
    expect(show.mounts[m.id]).toMatchObject({ name: 'Vara 1', maxLoadKg: 100, heightMm: 5000 });
    show = removeMount(show, m.id);
    expect(show.mounts).toEqual({});
    expect(show.elements[ids[0]!]!.luminaire!.mountId).toBeNull();
    expect(show.elements[ids[0]!]).toBeDefined();
  });
});

describe('numbering', () => {
  test('units follow the mounts and then left to right', () => {
    const [start, ids] = plot();
    let show = start;
    const [s1, a] = addMount(show, { kind: 'bar', name: 'Vara 1', from: { x: 0, y: 1000 }, to: { x: 4000, y: 1000 } });
    const [s2, b] = addMount(s1, { kind: 'floor', name: 'Suelo', from: { x: 0, y: 3000 }, to: { x: 4000, y: 3000 } });
    show = s2;
    show = updateLuminaire(show, ids[0]!, { mountId: a.id });
    show = updateLuminaire(show, ids[1]!, { mountId: a.id });
    show = updateLuminaire(show, ids[2]!, { mountId: b.id });
    show = autoNumber(show);
    expect(show.elements[ids[1]!]!.luminaire!.unit).toBe(1); // x 1000
    expect(show.elements[ids[0]!]!.luminaire!.unit).toBe(2); // x 3000
    expect(show.elements[ids[2]!]!.luminaire!.unit).toBe(3); // other mount
  });

  test('unmounted luminaires go last', () => {
    const [start, ids] = plot();
    let show = start;
    const [s_a, a] = addMount(show, { kind: 'bar', name: 'Vara 1', from: { x: 0, y: 0 }, to: { x: 1, y: 0 } });
    show = s_a;
    show = updateLuminaire(show, ids[2]!, { mountId: a.id });
    show = autoNumber(show);
    expect(show.elements[ids[2]!]!.luminaire!.unit).toBe(1);
  });
});

describe('fixture models', () => {
  test('a model sets weight and power; a model without them leaves the user values', () => {
    const [show, ids] = plot();
    const s1 = setFixtureModel(show, ids[0]!, { id: 'etc.s4-19', weightKg: 6.3, powerW: 575 });
    expect(s1.elements[ids[0]!]).toMatchObject({ weightKg: 6.3, powerW: 575 });
    expect(s1.elements[ids[0]!]!.luminaire!.modelId).toBe('etc.s4-19');
    const s2 = setFixtureModel(s1, ids[0]!, { id: 'generic.pc-1k', weightKg: null, powerW: 1000 });
    expect(s2.elements[ids[0]!]).toMatchObject({ weightKg: 6.3, powerW: 1000 });
    expect(setFixtureModel(s2, ids[0]!, null).elements[ids[0]!]!.luminaire!.modelId).toBeNull();
  });
});

describe('focus', () => {
  test('the beam is the lens angle of the model, the widest of a range, or unknown', () => {
    const [show, ids] = plot();
    expect(beamDegrees(show.elements[ids[0]!]!)).toBeNull();
    const s1 = setFixtureModel(show, ids[0]!, { id: 'etc.s4-19', weightKg: 6.3, powerW: 575 });
    expect(beamDegrees(s1.elements[ids[0]!]!)).toBe(19);
  });
  test('the optic of the luminaire wins over the model, and PAR lamps are read by name', () => {
    const [show, ids] = plot();
    const s1 = setFixtureModel(show, ids[0]!, { id: 'etc.s4-19', weightKg: 6.3, powerW: 575 });
    expect(beamDegrees(updateLuminaire(s1, ids[0]!, { optic: '25/50°' }).elements[ids[0]!]!)).toBe(50);
    expect(beamDegrees(updateLuminaire(s1, ids[0]!, { optic: 'CP62' }).elements[ids[0]!]!)).toBe(25);
    expect(beamDegrees(updateLuminaire(s1, ids[0]!, { optic: 'PAR 56 NSP' }).elements[ids[0]!]!)).toBe(12);
    expect(beamDegrees(updateLuminaire(s1, ids[0]!, { optic: 'MFL' }).elements[ids[0]!]!)).toBe(25);
    expect(beamDegrees(updateLuminaire(s1, ids[0]!, { optic: 'PAR 56 MFL' }).elements[ids[0]!]!)).toBe(17);
    const par56 = setFixtureModel(show, ids[0]!, { id: 'generic.par56', weightKg: 2, powerW: 300 });
    expect(beamDegrees(updateLuminaire(par56, ids[0]!, { optic: 'WFL' }).elements[ids[0]!]!)).toBe(25);
    expect(beamDegrees(updateLuminaire(s1, ids[0]!, { optic: 'WFL' }).elements[ids[0]!]!)).toBe(19);
    expect(beamDegrees(updateLuminaire(s1, ids[0]!, { optic: 'lente corta' }).elements[ids[0]!]!)).toBe(19);
    expect(opticDegrees('12,5-30 °')).toBe(30);
    expect(opticDegrees('asimétrico')).toBeNull();
    expect(opticDegrees('PAR 64')).toBeNull();
  });
  test('a number in the optic is an angle only with its degree sign or alone', () => {
    const read = { '26° 150W': 26, '15° - 30°': 30, '19º': 19, '26': 26, '25/50': 50, '36° + iris 2': 36, 'Fresnel 150mm': null, '750 W': null, '6x9': null, 'R119': null, 'HPL 575': null, '16° haz, 37° campo': 37 };
    expect(Object.fromEntries(Object.keys(read).map((x) => [x, opticDegrees(x)]))).toEqual(read);
  });
  test('a focus point is stored in the luminaire and starts in the middle of the stage', () => {
    const [show, ids] = plot();
    const p = defaultFocus(show);
    expect(p).toEqual({ x: 4000, y: 2500 });
    const s = updateLuminaire(show, ids[0]!, { focus: p });
    expect(s.elements[ids[0]!]!.luminaire!.focus).toEqual(p);
  });
});

describe('load', () => {
  test('mount stats count, add weight and power, and flag an overloaded bar', () => {
    const [start, ids] = plot();
    let show = start;
    const [s_m, m] = addMount(show, { kind: 'bar', name: 'Vara 1', from: { x: 0, y: 0 }, to: { x: 1, y: 0 }, maxLoadKg: 10 });
    show = s_m;
    show = updateLuminaire(show, ids[0]!, { mountId: m.id });
    show = updateLuminaire(show, ids[1]!, { mountId: m.id });
    const stats = mountStats(show);
    expect(stats).toHaveLength(2); // the bar and the one left unmounted
    expect(stats[0]).toMatchObject({ mountId: m.id, count: 2, weightKg: 13.6, powerW: 1500, overloaded: true });
    expect(stats[1]).toMatchObject({ mountId: null, count: 1 });
  });

  test('circuits give power and amps at the show voltage, and phases add them up', () => {
    const [start, ids] = plot();
    let show = start;
    show = { ...show, region: { ...show.region, voltage: 230 } };
    show = updateLuminaire(show, ids[0]!, { circuit: 1 });
    show = updateLuminaire(show, ids[1]!, { circuit: 1 });
    show = updateLuminaire(show, ids[2]!, { circuit: 2 });
    show = setCircuitPhase(show, 1, 1);
    expect(circuitLoads(show)).toEqual([
      { circuit: 1, count: 2, powerW: 1500, amps: 6.52, phase: 1 },
      { circuit: 2, count: 1, powerW: 750, amps: 3.26, phase: null },
    ]);
    expect(phaseLoads(show)).toEqual([
      { phase: 1, powerW: 1500, amps: 6.52 },
      { phase: null, powerW: 750, amps: 3.26 },
    ]);
    show = setCircuitPhase(show, 1, 2);
    expect(show.electrical.circuits).toHaveLength(1);
  });

  test('a dimmer over its maximum is flagged', () => {
    const [start, ids] = plot();
    let show = start;
    show = updateLuminaire(show, ids[0]!, { dimmer: 5 });
    show = updateLuminaire(show, ids[1]!, { dimmer: 5 });
    show = setDimmerMax(show, 5, 1200);
    expect(dimmerLoads(show)).toEqual([{ dimmer: 5, count: 2, powerW: 1500, maxW: 1200, overloaded: true }]);
    show = setDimmerMax(show, 5, 2400);
    expect(dimmerLoads(show)[0]!.overloaded).toBe(false);
  });
});

describe('packages with lights', () => {
  test('the theatre package hangs its lights from its bars, booms and the floor, each one on a mount', () => {
    const show = showFromPackage(packageById('theatre')!, 't', 'es');
    const lit = luminaires(show);
    expect(lit.length).toBeGreaterThan(10);
    const mounts = Object.values(show.mounts);
    expect(new Set(mounts.map((m) => m.kind))).toEqual(new Set(['bar', 'pipe', 'boom', 'floor']));
    expect(lit.every((e) => e.luminaire!.mountId && show.mounts[e.luminaire!.mountId])).toBe(true);
    expect(mounts.map((m) => m.name)).toContain('Vara 1');
  });
  test('the examples put lights on every kind of mount between them', () => {
    const kinds = new Set(PACKAGES.flatMap((p) => Object.values(showFromPackage(p, 't', 'es').mounts).map((m) => m.kind)));
    expect(kinds).toEqual(new Set(['bar', 'pipe', 'truss', 'boom', 'floor']));
  });
  test('a package without lights has no mounts', () => {
    expect(showFromPackage(packageById('singer')!, 't', 'es').mounts).toEqual({});
  });
});

describe('breakers', () => {
  test('a breaker is set per phase by name and updated in place', async () => {
    const { setPhaseBreaker } = await import('./lights.ts');
    const show = newShow('t');
    const s1 = setPhaseBreaker(show, 2, 16);
    expect(s1.electrical.phases).toEqual([expect.objectContaining({ name: 'L2', breakerA: 16 })]);
    const s2 = setPhaseBreaker(s1, 2, 25);
    expect(s2.electrical.phases).toHaveLength(1);
    expect(s2.electrical.phases[0]!.breakerA).toBe(25);
    expect(setPhaseBreaker(s2, 2, null).electrical.phases[0]!.breakerA).toBeNull();
  });
});

describe('power of the rest of the equipment', () => {
  test('equipment with a phase counts in that phase next to the lights, and the rest under none', () => {
    const [start] = plot();
    const [s1, amp] = addElement(start, { type: { id: 'amp.guitar', version: 1 }, x: 0, y: 0, layerId: 'l-audio', powerW: 460, phase: 2 });
    const [s2] = addElement(s1, { type: { id: 'video.projector', version: 1 }, x: 500, y: 0, layerId: 'l-control', powerW: 400 });
    const [s3] = addElement(s2, { type: { id: 'furniture.chair', version: 1 }, x: 900, y: 0, layerId: 'l-stage' });
    expect(powered(s3).map((e) => e.powerW).sort()).toEqual([400, 460]);
    expect(amp.phase).toBe(2);
    const loads = phaseLoads(s3);
    expect(loads.find((p) => p.phase === 2)?.powerW).toBe(460);
    expect(loads.find((p) => p.phase === null)?.powerW).toBe(400);
  });

  test('the library gives typical power to equipment and none to what has no plug', () => {
    expect(itemById('video.projector')?.powerW).toBe(400);
    expect(itemById('pa.sub')?.powerW).toBe(1000);
    expect(itemById('furniture.chair')?.powerW).toBeNull();
    expect(itemById('rack.di')?.powerW).toBeNull();
  });
});
