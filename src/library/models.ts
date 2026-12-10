// Datasheet values read on 2026-11-02 (docs/research/luminarias-teatro.md and audio-modelos.md).
// Every number has its source URL; what had no datasheet is empty or marked as an estimate.
import oflData from './ofl-data.json';
import type { SourceKind } from '../model/schema.ts';
import type { AudioModel, FixtureKind, FixtureModel } from './types.ts';

const ETC_WEIGHTS = 'https://support.etcconnect.com/ETC/Fixtures/Source_Four/Source_Four_ERS_and_HID/Fixture_and_Shipping_Weights_of_Source_Four';
const ALTMAN = 'https://www.altmanlighting.com/wp-content/uploads';
/** Archived datasheets of Strand, Selecon and others. */
const TC = 'https://www.theatrecrafts.com/archive/documents';
/** A French dealer's copies of Robert Juliat and ADB datasheets. */
const LABS = 'https://www.la-bs.com/Objets';
/** A Russian dealer's copies of Robert Juliat datasheets. */
const IMLIGHT = 'https://www.imlight.ru/files/PDF/svet/RJ';
const SUPER_KORRIGAN = `${IMLIGHT}/SLEDYASHIE/SUPER_KORRIGAN/super_korrigan-1149_tehnicheskaya_dokumentaciya_en.pdf`;
const RJ_613SX = 'https://www.robertjuliat.com/Product_Specifications/Fiches_EN/Standard/DSEN045_613SX.pdf';
const ADB_EUROPE =`${LABS}/F101_dt.pdf`;
const ADB_105 = `${LABS}/DSN105_dt.pdf`;
const ADB_105_NOTE = '1000/1200 W; el peso es el que la ficha da para toda la serie Europe 105';
const OFL = 'https://open-fixture-library.org';
const OFL_SOURCE = new Map((oflData as unknown as { id: string; source: string }[]).map((f) => [f.id, f.source]));
/** "Robert Juliat 613SX; peso sin dato": the fixture the figures come from, and the remark about them, if any. */
const fromAndNote = (text: string): { from: string; note?: string } => {
  const [from = text, note] = text.split('; ');
  return note ? { from, note } : { from };
};

/**
 * Generic models, by family, power and optic: what a rider asks for when it names no brand. Each takes the figures of one
 * representative fixture, named in its note, and stays an estimate (docs/research/generic-fixtures-2026-12-10.md).
 * The first four ids predate 2026-12-10 and are kept because saved shows name them.
 */
const GENERIC_FIXTURES: FixtureModel[] = (
  [
    // Ellipsoidals.
    ['generic.ers-750', 'ellipsoidal', 'Recorte fijo 750 W', 'Ellipsoidal, fixed, 750 W', 6.3, 750, '19, 26, 36, 50°', ETC_WEIGHTS, 'ETC Source Four', ['light.ellipsoidal', 'light.gobo'], ['5°', '10°', '14°', '19°', '26°', '36°', '50°', '70°', '90°']],
    ['generic.ers-750-zoom-15-30', 'ellipsoidal', 'Recorte zoom 750 W 15-30°', 'Ellipsoidal, zoom, 750 W, 15-30°', 9.5, 750, '15-30°', ETC_WEIGHTS, 'ETC Source Four Zoom', ['light.ellipsoidal'], ['15-30°']],
    ['generic.ers-750-zoom-25-50', 'ellipsoidal', 'Recorte zoom 750 W 25-50°', 'Ellipsoidal, zoom, 750 W, 25-50°', 7.6, 750, '25-50°', ETC_WEIGHTS, 'ETC Source Four Zoom', ['light.ellipsoidal'], ['25-50°']],
    ['generic.ers-1k-zoom-16-35', 'ellipsoidal', 'Recorte zoom 1 kW 16-35°', 'Ellipsoidal, zoom, 1 kW, 16-35°', 13, 1000, '16-35°', 'https://www.robertjuliat.com/Product_Specifications/Fiches_EN/Standard/DSEN049_614SX.pdf', 'Robert Juliat 614SX', ['light.ellipsoidal'], ['16-35°']],
    ['generic.ers-1k-zoom-28-54', 'ellipsoidal', 'Recorte zoom 1 kW 28-54°', 'Ellipsoidal, zoom, 1 kW, 28-54°', 11, 1000, '28-54°', RJ_613SX, 'Robert Juliat 613SX', ['light.ellipsoidal'], ['28-54°']],
    ['generic.ers-2k5-zoom-15-40', 'ellipsoidal', 'Recorte zoom 2,5 kW 15-40°', 'Ellipsoidal, zoom, 2.5 kW, 15-40°', 20, 2500, '15-40°', 'https://monaco.novelty.fr/download/materiel_fiches_techniques/1186131644.pdf', 'Robert Juliat 714SX; el rango es del 714SX2, de una tienda', ['light.ellipsoidal'], ['15-40°']],
    // Fresnels and PCs.
    ['generic.fresnel-650', 'fresnel', 'Fresnel 650 W', 'Fresnel 650 W', 3, 650, '12-52°', 'https://arri.com/en/lighting/tungsten/arri-junior/arri-650-plus', 'ARRI 650 Plus', ['light.fresnel'], ['12-52°']],
    ['generic.fresnel-1k', 'fresnel', 'Fresnel 1 kW', 'Fresnel 1 kW', 5.3, 1000, '7-50°', 'https://www.theatrecrafts.com/archive/documents/rama_150_fft_fresnel.pdf', 'Selecon Rama 150', ['light.fresnel'], ['7-50°']],
    ['generic.fresnel-2k', 'fresnel', 'Fresnel 2 kW', 'Fresnel 2 kW', 6.8, 2000, '12-57°', 'https://www.bhphotovideo.com/c/product/575718-REG/Arri_551201_T2_Location_Fresnel.html', 'ARRI T2; de una tienda', ['light.fresnel', 'light.hmi'], ['12-57°']],
    ['generic.fresnel-5k', 'fresnel', 'Fresnel 5 kW', 'Fresnel 5 kW', 12, 5000, '10-54°', 'https://arri.com/en/lighting/tungsten/true-blue-t/t5', 'ARRI T5', ['light.fresnel', 'light.hmi'], ['10-54°']],
    ['generic.pc-650', 'pc', 'PC 650 W', 'PC 650 W', 3.5, 650, '4-64°', 'https://www.theatrecrafts.com/archive/documents/selecon_acclaim_pc_230V.pdf', 'Selecon Acclaim PC; peso de una tienda', ['light.pc'], ['4-64°']],
    ['generic.pc-1k', 'pc', 'PC 1 kW', 'PC 1 kW', 8.5, 1000, '8-63°', `${LABS}Multimedia/387/FR/310HPC_ROBERT-JULIAT_dt.pdf`, 'Robert Juliat 310HPC', ['light.pc'], ['8-63°']],
    ['generic.pc-2k', 'pc', 'PC 2 kW', 'PC 2 kW', 7.5, 2000, '4,5-62°', 'https://www.theatrecrafts.com/archive/documents/rama_175_ft_pc__spec_sheet.pdf', 'Selecon Rama 175 PC', ['light.pc'], ['4,5-62°']],
    // PAR cans: the optic is the lamp.
    ['generic.par64', 'par', 'PAR 64 1000 W', 'PAR 64 1000 W', 2.4, 1000, '11-25°', 'https://www.thomann.co.uk/osram_64739_4_par_64_mfl_cp_62.htm', 'Osram CP60, CP61, CP62; peso: carcasa larga Showtec de 1,92 kg, de una tienda, más la lámpara estimada', ['light.par', 'light.par64'], ['CP60', 'CP61', 'CP62']],
    ['generic.par56', 'par', 'PAR 56 300 W', 'PAR 56 300 W', 1.6, 300, '9-25°', 'https://dtsheet.com/doc/1600443/family-data-sheet', 'Osram aluPAR 56 230 V; peso: carcasa larga Eurolite de 1,3 kg más la lámpara estimada', ['light.par'], ['NSP', 'MFL', 'WFL']],
    ['generic.par36-pinspot', 'par', 'Pinspot PAR 36 30 W', 'Pinspot PAR 36 30 W', 1.23, 30, '15°', 'https://www.steinigke.de/en/data/mpn88061002-tungsram-4515-par-36-64v-30w-vnsp-100h.pdf', 'GE / Tungsram 4515; peso del Eurolite T-36 con transformador', ['light.pinspot', 'light.par'], ['4515']],
    ['generic.par16', 'par', 'PAR 16 50 W', 'PAR 16 50 W', 0.34, 50, '35°', 'https://mea.ledvance.com/en/product-datasheet/7113/87243', 'Ledvance Halopar 16 GU10; peso del Eurolite PAR-16 Spot GU-10', ['light.par', 'light.pinspot'], ['35°']],
    // Floods, cyc lights and blinders.
    ['generic.cyc-1k', 'cyc', 'Panorama asimétrico 1 kW', 'Cyc light, asymmetric, 1 kW', 8.5, 1000, 'asimétrico', 'https://www.theatrecrafts.com/archive/documents/iriscyc.pdf', 'Strand Iris 1', ['light.cyc', 'light.ground-row', 'light.strip'], []],
    ['generic.cyc-4x1k', 'cyc', 'Ciclorama 4 celdas 4 × 1 kW', 'Cyc light, 4 cells, 4 × 1 kW', 28.5, 4000, 'asimétrico', 'https://www.theatrecrafts.com/archive/documents/iriscyc.pdf', 'Strand Iris 4', ['light.cyc', 'light.ground-row', 'light.strip'], []],
    ['generic.flood-500', 'scoop', 'Panorama simétrico 500 W', 'Flood, symmetric, 500 W', 3.8, 500, 'simétrico', 'https://www.theatrecrafts.com/archive/documents/codaspec.pdf', 'Strand Coda 500/1', ['light.scoop', 'light.cyc', 'light.flood-ip', 'light.work'], []],
    ['generic.flood-1k', 'scoop', 'Panorama simétrico 1 kW', 'Flood, symmetric, 1 kW', 4.3, 1000, 'simétrico', 'https://www.theatrecrafts.com/archive/documents/codaspec.pdf', 'Strand Coda 1000', ['light.scoop', 'light.cyc', 'light.flood-ip', 'light.work'], []],
    ['generic.blinder-2', 'par', 'Blinder 2 × 650 W', 'Blinder 2 × 650 W', 2.96, 1300, 'DWE', 'https://bekafun.com/en/a/2788232/dap-30770-stage-blinder-2-black-dmx-bulb-120v-650w-dwe', 'DAP Stage Blinder 2; de una tienda', ['light.blinder'], []],
    ['generic.blinder-4', 'par', 'Blinder 4 × 650 W', 'Blinder 4 × 650 W', 4, 2600, 'DWE', 'https://www.artsound.gr/product/general-electric-blinder-black-4-lamps-dwe-par-36-120v-650w/', 'GE 4 × DWE PAR 36; de una tienda', ['light.blinder'], []],
    ['generic.blinder-8', 'par', 'Blinder 8 × 650 W', 'Blinder 8 × 650 W', 11, 5200, 'DWE', 'https://bekafun.com/en/a/2788288/dap-30774-stage-blinder-8-black-dmx-bulb-120v-650w-dwe', 'DAP Stage Blinder 8; de una tienda', ['light.blinder'], []],
    // Followspots.
    ['generic.followspot-575', 'followspot', 'Seguidor 575 W MSD', 'Followspot 575 W MSD', 16, 720, '10,5-22,5°', `${IMLIGHT}/SLEDYASHIE/BUXIE/buxie-1124d_tehnicheskaya_dokumentaciya_en.pdf`, 'Robert Juliat Buxie; la potencia es el consumo con la fuente', ['light.followspot'], []],
    ['generic.followspot-1200', 'followspot', 'Seguidor 1200 W HMI', 'Followspot 1200 W HMI', 33, 1550, '7-14,5°', SUPER_KORRIGAN, 'Robert Juliat Super Korrigan; la potencia es el consumo con la fuente, que pesa 24 kg aparte', ['light.followspot'], []],
    ['generic.followspot-led', 'followspot', 'Seguidor LED 600 W', 'Followspot LED 600 W', 40, 600, '13-24°', 'https://www.robertjuliat.com/Product_Specifications/Fiches_EN/Standard/DSEN291_1469.pdf', 'Robert Juliat Alice', ['light.followspot'], []],
  ] as const
)
  .map(([id, kind, es, en, weightKg, powerW, beam, source, from, types, optics]): FixtureModel => ({
    id,
    brand: 'Generic',
    model: en,
    name: { es, en },
    kind,
    weightKg,
    powerW,
    beam,
    source,
    estimate: true,
    ...fromAndNote(from),
    types: [...types],
    optics: [...optics],
  }))
  .concat(
    (
      [
        // LED and moving: the representative fixture's Open Fixture Library entry, with its DMX modes (channel counts),
        // unless a datasheet URL is given.
        ['generic.led-par', 'ledpar', 'PAR LED RGBW', 'LED PAR, RGBW', 5.4, 65, '4-40°', 'Chauvet Professional COLORado 1 Solo', 'ofl.chauvet-professional.colorado-1-solo', [9, 12, 17], ['light.led-par', 'light.led-par-mini', 'light.uplighter', 'light.uplight-battery', 'light.par']],
        ['generic.led-profile', 'led', 'Recorte LED', 'LED ellipsoidal', 7.7, 147, 'según lente', 'ETC ColorSource Spot', 'ofl.etc.colorsource-spot', [1, 3, 5, 6], ['light.led-profile', 'light.ellipsoidal']],
        ['generic.led-fresnel', 'led', 'Fresnel LED', 'LED Fresnel', 8.4, 120, '7-50°', 'Selecon Rama LED Fresnel', 'https://www.procom-me.com/wp-content/uploads/2016/11/Rama_LED_Fresnel_DataSheet.pdf', [], ['light.led-fresnel', 'light.fresnel']],
        ['generic.mover-wash', 'moving', 'Cabeza móvil wash LED', 'Moving wash, LED', 5.6, 260, '11-58°', 'Martin MAC Aura', 'ofl.martin.mac-aura', [14, 25], ['light.moving-wash', 'light.led-mover']],
        ['generic.mover-spot', 'moving', 'Cabeza móvil spot', 'Moving spot', 19, 500, '9-40°', 'Robe Robin Viva CMY', 'ofl.robe.robin-viva-cmy', [26, 32], ['light.moving-spot', 'light.led-mover']],
        ['generic.mover-beam', 'moving', 'Cabeza móvil beam', 'Moving beam', 19, 350, '0-3,8°', 'Clay Paky Sharpy; consumo máximo de la ficha (350 VA), modos de la OFL', 'https://www.claypaky.it/products/sharpy-legacy/', [16, 20], ['light.beam']],
        ['generic.mover-hybrid', 'moving', 'Cabeza móvil híbrida', 'Moving hybrid', 15, 470, '2,5-20°', 'Robe Pointe; zoom de 2,5-10° en beam y 5-20° en spot', 'https://www.la-bs.com/Objets/POINTE_dt.pdf', [], ['light.mover-hybrid']],
        ['generic.led-bar', 'led', 'Barra LED', 'LED bar', 4.74, 90, '40°', 'American DJ Ultra Hex Bar 12', 'ofl.american-dj.ultra-hex-bar-12', [6, 7, 8, 12, 36], ['light.led-bar', 'light.strip', 'light.footlight', 'light.ground-row']],
        ['generic.led-blinder', 'led', 'Blinder LED', 'LED blinder', 5.1, 229, '60°', 'Elation CUEPIX Blinder WW2', 'ofl.elation.cuepix-blinder-ww2', [1, 2, 3, 4], ['light.blinder']],
        ['generic.led-strobe', 'strobe', 'Estroboscopio LED', 'LED strobe', 4.5, 160, '', 'Futurelight STB-648', 'ofl.futurelight.stb-648-led-strobe-smd-5050', [2], ['effect.strobe']],
        ['generic.strobe-3000', 'strobe', 'Estroboscopio 3000 W', 'Strobe 3000 W', 7.5, 3000, '', 'Martin Atomic 3000', 'ofl.martin.atomic-3000', [1, 3, 4], ['effect.strobe']],
      ] as const
    ).map(([id, kind, es, en, weightKg, powerW, beam, from, ref, modes, types]): FixtureModel => ({
      id,
      brand: 'Generic',
      model: en,
      name: { es, en },
      kind,
      weightKg,
      powerW,
      beam,
      source: ref.startsWith('ofl.') ? (OFL_SOURCE.get(ref) ?? OFL) : ref,
      estimate: true,
      ...fromAndNote(from),
      modes: modes.map((n) => [`${n} ch`, n]),
      types: [...types],
      optics: [],
    })),
  );

/** The library types a model of each kind fits, for the models that do not list their own. */
export const KIND_TYPES: Record<FixtureKind, string[]> = {
  ellipsoidal: ['light.ellipsoidal', 'light.gobo'],
  fresnel: ['light.fresnel', 'light.hmi'],
  pc: ['light.pc'],
  par: ['light.par', 'light.par64'],
  scoop: ['light.scoop', 'light.flood-ip', 'light.work'],
  strip: ['light.strip', 'light.ground-row', 'light.footlight'],
  cyc: ['light.cyc', 'light.ground-row'],
  followspot: ['light.followspot', 'light.searchlight'],
  ledpar: ['light.led-par', 'light.led-par-mini', 'light.uplighter', 'light.uplight-battery'],
  haze: ['effect.haze'],
  smoke: ['effect.smoke', 'effect.lowfog'],
  strobe: ['effect.strobe'],
  moving: ['light.moving-spot', 'light.moving-wash', 'light.beam', 'light.mover-hybrid', 'light.led-mover'],
  led: ['light.led-par', 'light.led-par-mini', 'light.led-bar', 'light.led-panel', 'light.led-profile', 'light.led-fresnel', 'light.led-zoom', 'light.cyc-led', 'light.blinder', 'light.matrix', 'light.pixel-tube', 'light.uplighter', 'light.uplight-battery', 'light.pinspot', 'light.uv', 'light.flood-ip', 'light.led-screen', 'light.ring-tripod', 'light.footlight'],
};

/** Whether a model suits a library type, by its own list or by its kind. */
export const fitsType = (f: FixtureModel, typeId: string): boolean => (f.types ?? KIND_TYPES[f.kind]).includes(typeId);

/** What the user reads for a model: the name of a generic in the language asked for, or brand and model. */
export const fixtureLabel = (f: FixtureModel, lang: 'es' | 'en'): string => (f.name ? f.name[lang] : `${f.brand} ${f.model}`);

export const FIXTURES: FixtureModel[] = [
  { id: 'etc.s4-5', brand: 'ETC', model: 'Source Four 5°', kind: 'ellipsoidal', weightKg: 8.7, powerW: 750, beam: '5°', source: ETC_WEIGHTS },
  { id: 'etc.s4-10', brand: 'ETC', model: 'Source Four 10°', kind: 'ellipsoidal', weightKg: 6.8, powerW: 750, beam: '10°', source: ETC_WEIGHTS },
  { id: 'etc.s4-14', brand: 'ETC', model: 'Source Four 14°', kind: 'ellipsoidal', weightKg: 8.8, powerW: 750, beam: '14°', source: ETC_WEIGHTS },
  { id: 'etc.s4-19', brand: 'ETC', model: 'Source Four 19°', kind: 'ellipsoidal', weightKg: 6.3, powerW: 750, beam: '19°', source: ETC_WEIGHTS },
  { id: 'etc.s4-26', brand: 'ETC', model: 'Source Four 26°', kind: 'ellipsoidal', weightKg: 6.4, powerW: 750, beam: '26°', source: 'https://www.etcconnect.com/WorkArea/DownloadAsset.aspx?id=10737460435', note: 'Con pinza; largo de 511 a 579 mm según la pinza' },
  { id: 'etc.s4-36', brand: 'ETC', model: 'Source Four 36°', kind: 'ellipsoidal', weightKg: 6.3, powerW: 750, beam: '36°', source: ETC_WEIGHTS },
  { id: 'etc.s4-50', brand: 'ETC', model: 'Source Four 50°', kind: 'ellipsoidal', weightKg: 6.3, powerW: 750, beam: '50°', source: ETC_WEIGHTS },
  { id: 'etc.s4-70', brand: 'ETC', model: 'Source Four 70°', kind: 'ellipsoidal', weightKg: 7.9, powerW: 750, beam: '70°', source: ETC_WEIGHTS },
  { id: 'etc.s4-90', brand: 'ETC', model: 'Source Four 90°', kind: 'ellipsoidal', weightKg: 8.0, powerW: 750, beam: '90°', source: ETC_WEIGHTS },
  { id: 'etc.s4-zoom-15-30', brand: 'ETC', model: 'Source Four Zoom 15-30°', kind: 'ellipsoidal', weightKg: 9.5, powerW: 750, beam: '15-30°', source: ETC_WEIGHTS },
  { id: 'etc.s4-zoom-25-50', brand: 'ETC', model: 'Source Four Zoom 25-50°', kind: 'ellipsoidal', weightKg: 7.6, powerW: 750, beam: '25-50°', source: ETC_WEIGHTS },
  { id: 'etc.s4-jr', brand: 'ETC', model: 'Source Four Jr 26/36/50°', kind: 'ellipsoidal', weightKg: 4.5, powerW: null, beam: '26-50°', source: ETC_WEIGHTS, note: 'Potencia sin leer' },
  { id: 'etc.s4-par-ea', brand: 'ETC', model: 'Source Four PAR EA', kind: 'par', weightKg: 3.4, powerW: 750, beam: 'según lente', source: ETC_WEIGHTS },
  { id: 'etc.s4-fresnel', brand: 'ETC', model: 'Source Four Fresnel', kind: 'fresnel', weightKg: null, powerW: 750, beam: '20-65°', source: 'https://images.static-thomann.de/pics/atg/atgdata/document/specs/s4_fresnel_datasheet.pdf', note: 'Peso oficial sin dato' },
  { id: 'etc.colorsource-par', brand: 'ETC', model: 'ColorSource PAR', kind: 'ledpar', weightKg: 3.8, powerW: 120, beam: 'según lente', source: 'https://www.etcconnect.com/Products/Entertainment-Fixtures/ColorSource-PAR/Tech-Specs.aspx', note: '90 W típica, 120 W máxima' },
  { id: 'altman.360q', brand: 'Altman', model: '360Q 6x9', kind: 'ellipsoidal', weightKg: 6.15, powerW: 750, beam: '16° haz, 37° campo', source: `${ALTMAN}/2016/08/360Q-Specifications.pdf` },
  { id: 'altman.shakespeare', brand: 'Altman', model: 'Shakespeare (fijo)', kind: 'ellipsoidal', weightKg: 8.5, powerW: 750, beam: '5-50°', source: `${ALTMAN}/2016/08/shakespeare_datasheet.pdf`, note: 'Peso de 8 a 9 kg según el modelo' },
  { id: 'altman.65q', brand: 'Altman', model: '65Q Fresnel 6"', kind: 'fresnel', weightKg: 4.1, powerW: 750, beam: '8,8-59° haz', source: `${ALTMAN}/2016/04/65Q.pdf` },
  { id: 'altman.scoop-153', brand: 'Altman', model: 'Scoop 153 (10")', kind: 'scoop', weightKg: 2.5, powerW: 400, beam: 'abierto', source: `${ALTMAN}/2018/10/Scoop153_Disc_Oct2018.pdf` },
  { id: 'altman.scoop-161', brand: 'Altman', model: 'Scoop 161 (16")', kind: 'scoop', weightKg: 3.83, powerW: 1000, beam: 'abierto', source: `${ALTMAN}/2016/04/Scoop161.pdf` },
  { id: 'altman.zipstrip-1', brand: 'Altman', model: 'Zip Strip ZS-1', kind: 'strip', weightKg: 6.8, powerW: 750, beam: 'abierto', source: `${ALTMAN}/2020/08/ZipStripData.pdf`, note: 'Potencia por circuito; MR-16 de 12 V' },
  { id: 'altman.zipstrip-4', brand: 'Altman', model: 'Zip Strip ZS-4', kind: 'strip', weightKg: 27, powerW: 750, beam: 'abierto', source: `${ALTMAN}/2020/08/ZipStripData.pdf`, note: 'Potencia por circuito' },
  { id: 'altman.econocyc', brand: 'Altman', model: 'EconoCyc', kind: 'cyc', weightKg: 4.3, powerW: 2000, beam: 'asimétrico', source: `${ALTMAN}/2016/04/EconoCyc.pdf` },
  { id: 'rj.614sx', brand: 'Robert Juliat', model: '614SX', kind: 'ellipsoidal', weightKg: 13, powerW: 1200, beam: '16-35°', source: 'https://www.robertjuliat.com/Product_Specifications/Fiches_EN/Standard/DSEN049_614SX.pdf', note: '1000/1200 W; 695 × 330 × 415 mm' },
  { id: 'rj.merlin-1515', brand: 'Robert Juliat', model: 'Merlin 1515', kind: 'followspot', weightKg: 76, powerW: 3000, beam: 'zoom', source: 'https://www.robertjuliat.com/Product_Specifications/Fiches_EN/Standard/DSEN226_1515.pdf', note: 'HMI de 2500 W; la potencia es el consumo de la fuente de 2500 W de Robert Juliat (3000 VA), no la de la lámpara' },
  { id: 'rj.713sx2', brand: 'Robert Juliat', model: '713SX2', kind: 'ellipsoidal', weightKg: 18, powerW: 2500, beam: '29-50°', source: `${IMLIGHT}/PROFILNUE/LAMPA/700SX2/713sx2_pasport_en.pdf`, note: '2000/2500 W' },
  { id: 'rj.310hf', brand: 'Robert Juliat', model: '310HF', kind: 'fresnel', weightKg: 7.7, powerW: 1200, beam: '6-46°', source: `${LABS}/310HF_dt.pdf`, note: '1000/1200 W' },
  { id: 'rj.310hpc', brand: 'Robert Juliat', model: '310HPC', kind: 'pc', weightKg: 8.5, powerW: 1200, beam: '8-63°', source: `${LABS}Multimedia/387/FR/310HPC_ROBERT-JULIAT_dt.pdf`, note: '1000/1200 W; lente plano-convexa' },
  { id: 'rj.329hf', brand: 'Robert Juliat', model: '329HF', kind: 'fresnel', weightKg: 14, powerW: 2500, beam: '7-49°', source: `${LABS}/329HF_dt.pdf`, note: '2000/2500 W' },
  { id: 'rj.329hpc', brand: 'Robert Juliat', model: '329HPC', kind: 'pc', weightKg: 14, powerW: 2500, beam: '16-72°', source: `${LABS}/329HPC_dt.pdf`, note: '2000/2500 W; lente plano-convexa' },
  { id: 'rj.buxie', brand: 'Robert Juliat', model: 'Buxie 1124D', kind: 'followspot', weightKg: 16, powerW: 720, beam: '10,5-22,5°', source: `${IMLIGHT}/SLEDYASHIE/BUXIE/buxie-1124d_tehnicheskaya_dokumentaciya_en.pdf`, note: 'MSD de 575 W; la potencia es el consumo; la fuente aparte pesa 2,8 kg' },
  { id: 'rj.super-korrigan', brand: 'Robert Juliat', model: 'Super Korrigan 1149', kind: 'followspot', weightKg: 33, powerW: 1550, beam: '7-14,5°', source: SUPER_KORRIGAN, note: 'HMI de 1200 W; la potencia es el consumo; la fuente magnética aparte pesa 24 kg' },
  { id: 'rj.korrigan-1011', brand: 'Robert Juliat', model: 'Korrigan 1011+', kind: 'followspot', weightKg: 29, powerW: 1200, beam: '', source: `${LABS}/KORRIGAN-B_ec.pdf`, note: 'HMI de 1200 W; manual técnico: el peso es el de la placa del cañón; la potencia es la de la lámpara, el manual no da el consumo con la fuente; ángulo sin dato' },
  { id: 'rj.613sx', brand: 'Robert Juliat', model: '613SX', kind: 'ellipsoidal', weightKg: 11, powerW: 1200, beam: '28-54°', source: RJ_613SX, note: '1000/1200 W' },
  { id: 'rj.710sx2', brand: 'Robert Juliat', model: '710SX2', kind: 'ellipsoidal', weightKg: 23, powerW: 2500, beam: '10-25°', source: 'https://www.robertjuliat.com/Product_Specifications/Fiches_EN/Standard/DSEN065_710SX2.pdf', note: '2000/2500 W' },
  { id: 'rj.714sx2', brand: 'Robert Juliat', model: '714SX2', kind: 'ellipsoidal', weightKg: 20, powerW: 2500, beam: '15-40°', source: 'https://www.robertjuliat.com/Product_Specifications/Fiches_EN/Standard/DSEN074_714SX2.pdf', note: '2000/2500 W' },
  { id: 'rj.zep2-661sx2', brand: 'Robert Juliat', model: 'ZEP2 661SX2', kind: 'led', weightKg: 18, powerW: 295, beam: '11-26°', source: 'https://muzcentre.ru/download/pdf/Robert%20Juliat%20ZEP2%20661SX2%20CW.pdf', note: 'LED blanco frío de 300 W; consumo máximo', types: ['light.led-profile', 'light.ellipsoidal', 'light.gobo'] },
  { id: 'rj.dalis-860', brand: 'Robert Juliat', model: 'Dalis 860', kind: 'led', weightKg: 11, powerW: 285, beam: 'asimétrico', source: 'https://goknight.com/content/documentation/DSEN241_860.pdf', note: 'LED de 8 colores', types: ['light.cyc-led', 'light.cyc', 'light.ground-row'] },
  // ADB Europe range (Belgium). "PC" here is prism-convex, as in the C103 and C203; the C101 and C201 are plano-convex.
  { id: 'adb.f101', brand: 'ADB', model: 'Europe F101', kind: 'fresnel', weightKg: 6, powerW: 1200, beam: '13-59°', source: ADB_EUROPE, note: '1000/1200 W' },
  { id: 'adb.c103', brand: 'ADB', model: 'Europe C103', kind: 'pc', weightKg: 9.6, powerW: 1200, beam: '7-61°', source: ADB_EUROPE, note: '1000/1200 W; prisma-convexa' },
  { id: 'adb.f201', brand: 'ADB', model: 'Europe F201', kind: 'fresnel', weightKg: 9.6, powerW: 2000, beam: '12-61°', source: ADB_EUROPE },
  { id: 'adb.c203', brand: 'ADB', model: 'Europe C203', kind: 'pc', weightKg: 12.6, powerW: 2000, beam: '8-58°', source: ADB_EUROPE, note: 'Prisma-convexa' },
  { id: 'adb.dn105', brand: 'ADB', model: 'Europe DN 105', kind: 'ellipsoidal', weightKg: 14, powerW: 1200, beam: '9-20°', source: ADB_105, note: ADB_105_NOTE },
  { id: 'adb.ds105', brand: 'ADB', model: 'Europe DS 105', kind: 'ellipsoidal', weightKg: 14, powerW: 1200, beam: '15-31°', source: ADB_105, note: ADB_105_NOTE },
  { id: 'adb.dw105', brand: 'ADB', model: 'Europe DW 105', kind: 'ellipsoidal', weightKg: 14, powerW: 1200, beam: '15-38°', source: ADB_105, note: ADB_105_NOTE },
  { id: 'adb.dvw105', brand: 'ADB', model: 'Europe DVW 105', kind: 'ellipsoidal', weightKg: 14, powerW: 1200, beam: '38-57°', source: ADB_105, note: ADB_105_NOTE },
  { id: 'adb.acp1001', brand: 'ADB', model: 'ACP 1001', kind: 'cyc', weightKg: 5, powerW: 1250, beam: 'asimétrico', source: 'http://www.nt-event.fr/wp-content/uploads/2018/09/FT_ACP1001_ADB_NT_EVENT.pdf', note: '625/1000/1250 W; ficha de ADB en la web de una empresa de alquiler' },
  // Strand (United Kingdom).
  { id: 'strand.sl-15-32', brand: 'Strand', model: 'SL 15/32', kind: 'ellipsoidal', weightKg: 7, powerW: 600, beam: '15-32°', source: `${TC}/slcoolzoom_15_32_23_50_datasheetA4.pdf` },
  { id: 'strand.sl-23-50', brand: 'Strand', model: 'SL 23/50', kind: 'ellipsoidal', weightKg: 6.9, powerW: 600, beam: '23-50°', source: `${TC}/slcoolzoom_15_32_23_50_datasheetA4.pdf` },
  { id: 'strand.cantata-f', brand: 'Strand', model: 'Cantata F', kind: 'fresnel', weightKg: 5.8, powerW: 1200, beam: '9-44°', source: `${TC}/cantatafpc.pdf`, note: 'Ángulo calculado de los factores de diámetro de la ficha' },
  { id: 'strand.cantata-pc', brand: 'Strand', model: 'Cantata PC', kind: 'pc', weightKg: 7.2, powerW: 1200, beam: '5-47°', source: `${TC}/cantatafpc.pdf`, note: 'Ángulo calculado de los factores de diámetro de la ficha' },
  { id: 'strand.quartet-f', brand: 'Strand', model: 'Quartet F', kind: 'fresnel', weightKg: 3.1, powerW: 650, beam: '10-40°', source: `${TC}/quartetmk2_1998.pdf` },
  { id: 'strand.quartet-pc', brand: 'Strand', model: 'Quartet PC', kind: 'pc', weightKg: 3.3, powerW: 650, beam: '7,5-55,5°', source: `${TC}/quartetmk2_1998.pdf` },
  // Selecon (New Zealand, now Signify).
  { id: 'selecon.pacific-14-35', brand: 'Selecon', model: 'Pacific 14-35', kind: 'ellipsoidal', weightKg: 9.8, powerW: 1000, beam: '14-35°', source: `${TC}/pacific_1435.pdf`, note: '600/800 W o 1000 W según la versión' },
  { id: 'selecon.pacific-23-50', brand: 'Selecon', model: 'Pacific 23-50', kind: 'ellipsoidal', weightKg: 8.7, powerW: 1000, beam: '23-50°', source: `${TC}/pacific_2350.pdf`, note: '600/800 W o 1000 W según la versión' },
  { id: 'selecon.acclaim-f', brand: 'Selecon', model: 'Acclaim Fresnel', kind: 'fresnel', weightKg: 3.36, powerW: 650, beam: '6-60°', source: `${TC}/Acclaim_Fresnel_SpecSheet.pdf` },
  { id: 'selecon.acclaim-pc', brand: 'Selecon', model: 'Acclaim PC', kind: 'pc', weightKg: 3.5, powerW: 650, beam: '4-64°', source: `${TC}/selecon_acclaim_pc_230V.pdf` },
  { id: 'selecon.rama-150-f', brand: 'Selecon', model: 'Rama 150 Fresnel', kind: 'fresnel', weightKg: 5.3, powerW: 1200, beam: '7-50°', source: `${TC}/rama_150_fft_fresnel.pdf`, note: '1000/1200 W' },
  { id: 'selecon.rama-175-pc', brand: 'Selecon', model: 'Rama 175 PC', kind: 'pc', weightKg: 7.5, powerW: 2000, beam: '4,5-62°', source: `${TC}/rama_175_ft_pc__spec_sheet.pdf` },
  // Teclumen and Spotlight (Italy): only what their pages give.
  { id: 'teclumen.curva-pc1200', brand: 'Teclumen', model: 'CURVA PC1200', kind: 'pc', weightKg: 6.4, powerW: 1200, beam: '8-60°', source: 'https://proone.com.vn/product/teclumen-curva-pc1200-black/', note: '1000/1200 W; ficha de un distribuidor, la web de Teclumen ya no responde' },
  { id: 'teclumen.curva-f1200', brand: 'Teclumen', model: 'CURVA F1200 Eco', kind: 'fresnel', weightKg: 5.8, powerW: 1200, beam: '10-56°', source: 'https://www.musicstore.com/en_US/USD/TECLUMEN-Theaterspot-Curva-1200-F-ECO-Bulb-GX-9-5-1000-1200/art-LIG0000928-000', note: '1000/1200 W; de una tienda; otro distribuidor da 5,3 kg' },
  { id: 'teclumen.curva-18-36', brand: 'Teclumen', model: 'Profile Curva 18/36', kind: 'ellipsoidal', weightKg: 12, powerW: 1200, beam: '18-36°', source: 'https://dhtgroup.vn/product/teclumen-profile-1000w-1200w-curva-18-36-2/', note: '650/1000/1200 W; ficha de un distribuidor' },
  { id: 'spotlight.combi-12-pc', brand: 'Spotlight', model: 'Combi 12 PC', kind: 'pc', weightKg: 6.8, powerW: 1200, beam: '4-63°', source: 'https://www.focon-showtechnic.com/artikeldetails.aspx?WPParams=50C9D4C6C5D2E6BDA5A98693A396', note: '1000/1200 W; de una tienda' },
  { id: 'spotlight.combi-12-zs', brand: 'Spotlight', model: 'Combi 12 ZS', kind: 'ellipsoidal', weightKg: 9.8, powerW: 1200, beam: '13-35°', source: 'https://www.focon-showtechnic.com/artikeldetails.aspx?WPParams=50C9D4C6C5D2E6BDA5A98693A59A', note: '1000/1200 W; de una tienda' },
  { id: 'spotlight.combi-12-zw', brand: 'Spotlight', model: 'Combi 12 ZW', kind: 'ellipsoidal', weightKg: 9.1, powerW: 1200, beam: '24-50°', source: 'https://www.focon-showtechnic.com/web.aspx?PageID=27&WebPortalCmd=13&WPParams=53BCD9AEB1DDD9E9C2D3B59EB787BDE5C6C9D7B3E3BBB89EA28295A2', note: '1000/1200 W; de una tienda' },
  ...GENERIC_FIXTURES,
];

const SHURE = 'https://pubs.shure.com/view/guide';

export const AUDIO: AudioModel[] = [
  { id: 'shure.sm58', brand: 'Shure', model: 'SM58', kind: 'mic', micType: 'dynamic', pattern: 'Cardioide', weightKg: 0.33, source: `${SHURE}/SM58/en-US.pdf` },
  { id: 'shure.sm57', brand: 'Shure', model: 'SM57', kind: 'mic', micType: 'dynamic', pattern: 'Cardioide', weightKg: 0.284, source: `${SHURE}/SM57/en-US.pdf` },
  { id: 'shure.beta52a', brand: 'Shure', model: 'Beta 52A', kind: 'mic', micType: 'dynamic', pattern: 'Supercardioide', weightKg: 0.605, source: 'https://content-files.shure.com/Pubs/BETA/Beta52a_Spec_Sheet.pdf' },
  { id: 'shure.beta91a', brand: 'Shure', model: 'Beta 91A', kind: 'mic', micType: 'condenser', pattern: 'Semicardioide (de superficie)', weightKg: 0.47, source: `${SHURE}/BETA91A/en-US.pdf` },
  { id: 'shure.sm81', brand: 'Shure', model: 'SM81', kind: 'mic', micType: 'condenser', pattern: 'Cardioide', weightKg: null, source: `${SHURE}/SM81/en-US.pdf`, note: 'Fantasma de 11 a 52 V según la guía' },
  { id: 'shure.ksm137', brand: 'Shure', model: 'KSM137', kind: 'mic', micType: 'condenser', pattern: 'Cardioide', weightKg: null, source: `${SHURE}/KSM137/en-US.pdf` },
  { id: 'shure.ksm32', brand: 'Shure', model: 'KSM32', kind: 'mic', micType: 'condenser', pattern: 'Cardioide', weightKg: null, source: `${SHURE}/KSM32/en-US.pdf` },
  { id: 'sennheiser.e604', brand: 'Sennheiser', model: 'e 604', kind: 'mic', micType: 'dynamic', pattern: 'Cardioide', weightKg: 0.06, source: 'https://www.sennheiser.com/en-us/catalog/products/microphones/e-604/e-604-004519', note: 'Sin cable' },
  { id: 'sennheiser.e609', brand: 'Sennheiser', model: 'e 609', kind: 'mic', micType: 'dynamic', pattern: 'Supercardioide', weightKg: 0.14, source: 'https://docs.cloud.sennheiser.com/en-us/evolution-wired/evolution-wired/specifications-e609.html' },
  { id: 'sennheiser.e835', brand: 'Sennheiser', model: 'e 835', kind: 'mic', micType: 'dynamic', pattern: 'Cardioide', weightKg: 0.33, source: 'https://www.sennheiser.com/en-us/catalog/products/microphones/e-835/e-835-004513', note: '330 o 346 g según la página' },
  { id: 'sennheiser.e906', brand: 'Sennheiser', model: 'e 906', kind: 'mic', micType: 'dynamic', pattern: 'Supercardioide', weightKg: 0.14, source: 'https://www.sennheiser.com/en-se/catalog/products/microphones/e-906/e-906-500202' },
  { id: 'akg.c414xlii', brand: 'AKG', model: 'C414 XLII', kind: 'mic', micType: 'condenser', pattern: 'Nueve patrones', weightKg: 0.3, source: 'https://www.akg.com/microphones/condenser-microphones/C414+XLII.html', note: '48 V (44 a 52 V)' },
  { id: 'radial.jdi', brand: 'Radial', model: 'JDI', kind: 'di', weightKg: 0.703, source: 'https://www.radialeng.com/product/jdi/specifications', note: 'Pasiva; 127 × 84 × 46 mm' },
  { id: 'radial.prodi', brand: 'Radial', model: 'ProDI', kind: 'di', weightKg: null, source: 'https://www.radialeng.com/product/prodi/specifications', note: 'Pasiva; ignora el fantasma' },
  { id: 'radial.j48', brand: 'Radial', model: 'J48', kind: 'di', weightKg: null, source: 'https://www.radialeng.com/product/j48', note: 'Activa; fantasma de 48 V' },
  { id: 'shure.psm300', brand: 'Shure', model: 'PSM 300', kind: 'iem', weightKg: 0.783, source: 'https://content-files.shure.com/Pubs/PSM300/PSM300_Spec_Sheet.pdf', note: 'Emisor; petaca P3R 98 g sin pilas' },
  { id: 'shure.psm900', brand: 'Shure', model: 'PSM 900', kind: 'iem', weightKg: 0.85, source: 'https://content-files.shure.com/Pubs/psm900/psm900-datasheet.pdf', note: 'Emisor' },
  { id: 'behringer.x32', brand: 'Behringer', model: 'X32', kind: 'console', weightKg: 20.6, inputs: 32, source: 'https://global.channelonline.com/acme/ccs/Products/overview/M025221227', note: '900 × 528 × 200 mm, de distribuidor; el fabricante no lo publica en su página' },
  { id: 'midas.m32', brand: 'Midas', model: 'M32', kind: 'console', weightKg: 25, inputs: 32, source: 'https://www.procom-me.com/products/midas-m32-live-digital-console-for-live-and-studio', note: '32 preamplis, 40 canales de entrada; 891 × 612 × 256 mm, de distribuidor' },
  { id: 'midas.dl16', brand: 'Midas', model: 'DL16', kind: 'stagebox', weightKg: 4.7, inputs: 16, source: 'https://www.bhphotovideo.com/c/product/1823218-REG/midas_dl16_16_input_8_output_stage_box_with.html/overview', note: '16 entradas, 8 salidas, 2U; 482 × 225 × 89 mm, de tienda' },
  { id: 'midas.dl32', brand: 'Midas', model: 'DL32', kind: 'stagebox', weightKg: 5.7, inputs: 32, source: 'https://cdn.mediavalet.com/aunsw/musictribe/I2S29IMZHUa0yyJi8oqqEQ/oeq7RxOvc0uXAz8JkXayZA/Original/QSG_MI_0606-ACR_DL32_JP.pdf', note: '483 × 242 × 138 mm; 32 entradas, 16 salidas' },
  { id: 'yamaha.dm3', brand: 'Yamaha', model: 'DM3', kind: 'console', weightKg: 6.5, inputs: 16, source: 'https://usa.yamaha.com/products/proaudio/mixers/dm3/specs.html', note: '320 × 140 × 455 mm' },
  { id: 'yamaha.ql1', brand: 'Yamaha', model: 'QL1', kind: 'console', weightKg: 14.7, source: 'https://usa.yamaha.com/products/proaudio/mixers/ql_series/specs.html', note: '468 × 272 × 562 mm; descatalogada' },
  { id: 'yamaha.cl1', brand: 'Yamaha', model: 'CL1', kind: 'console', weightKg: null, source: 'https://usa.yamaha.com/products/proaudio/mixers/cl_series/specs.html', note: 'Peso y entradas por confirmar en la ficha: no se pudo leer la página del fabricante' },
  { id: 'yamaha.cl5', brand: 'Yamaha', model: 'CL5', kind: 'console', weightKg: 36, source: 'https://usa.yamaha.com/products/proaudio/mixers/cl_series/specs.html', note: '1053 × 299 × 667 mm; descatalogada' },
  { id: 'sennheiser.ew-dx', brand: 'Sennheiser', model: 'EW-DX', kind: 'wireless', weightKg: null, source: 'https://docs.cloud.sennheiser.com/en-us/ew-d/ew-d/specifications-ew-dx-em2.html', note: 'Receptor EM 2: unos 1000 g; las bandas dependen de la región' },
  { id: 'shure.ulxd', brand: 'Shure', model: 'ULX-D', kind: 'wireless', weightKg: 0.913, source: `${SHURE}/ULXD/en-US.pdf`, note: 'Receptor cuádruple sin antenas; petaca 142 g sin pilas' },
  { id: 'shure.qlxd', brand: 'Shure', model: 'QLX-D', kind: 'wireless', weightKg: 0.777, source: `${SHURE}/QLXD/en-US.pdf`, note: 'Receptor QLXD4 sin antenas; petaca 138 g sin pilas' },
  { id: 'shure.slxd', brand: 'Shure', model: 'SLX-D', kind: 'wireless', weightKg: 0.816, source: 'https://content-files.shure.com/publications/specSheet/en/slx-d-spec-sheet.pdf', note: 'Receptor SLXD4 sin antenas' },
];

export const audioById = (id: string): AudioModel | undefined => AUDIO.find((a) => a.id === id);
/** Fixtures from the Open Fixture Library (MIT), built by `scripts/import-ofl.mjs`. Weight and power are volunteers' data, marked `community`. */
export const OFL_FIXTURES: FixtureModel[] = (oflData as unknown as Omit<FixtureModel, 'estimate'>[]).map((f) => ({ ...f, community: true }));
const FIXTURE_BY_ID = new Map<string, FixtureModel>([...FIXTURES, ...OFL_FIXTURES].map((f) => [f.id, f]));
export const fixtureById = (id: string): FixtureModel | undefined => FIXTURE_BY_ID.get(id);

/** What the user reads: "Shure SM57". Free text that is not a model id is shown as it is. */
export const audioLabel = (value: string): string => {
  const m = audioById(value);
  return m ? `${m.brand} ${m.model}` : value;
};

/** The model id for a label the user picked or typed ("shure sm57"), or the text itself when it is no known model. */
export function audioFromLabel(text: string): string {
  const q = text.trim().toLowerCase();
  const m = AUDIO.find((a) => a.id === q || `${a.brand} ${a.model}`.toLowerCase() === q);
  return m ? m.id : text;
}

/** The kind of source of a channel: the one the user chose, or what its device says it is. */
export const channelKind = (ch: { kind?: SourceKind | null; mic: string }): SourceKind => ch.kind ?? (audioById(ch.mic)?.kind === 'di' ? 'di' : 'mic');

/** Phantom power follows the microphone type; a DI follows its own model; unknown models say nothing. */
export function needsPhantom(modelId: string): boolean | null {
  const m = audioById(modelId);
  if (!m) return null;
  if (m.kind === 'mic') return m.micType === 'condenser';
  if (m.id === 'radial.j48') return true;
  return false;
}
