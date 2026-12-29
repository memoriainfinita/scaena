// Data model of a show (montaje). Everything is serializable; units are millimetres, kilograms and watts.
// Derived data is not stored: only manual adjustments on top of it (see docs/design/modelo-2026-10-29.md).
import * as v from 'valibot';
import { isCleanMarkup, MAX_SVG_BYTES } from '../library/svg-clean.ts';
import { LIMITS } from './limits.ts';

export const FORMAT_VERSION = 4;

const id = v.pipe(v.string(), v.minLength(1), v.maxLength(64));
const mm = v.pipe(v.number(), v.finite());
const text = (max: number = LIMITS.notes) => v.optional(v.pipe(v.string(), v.maxLength(max)), '');

export const Paper = v.picklist(['A4', 'A3', 'Letter', 'Tabloid']);
export const Units = v.picklist(['metric', 'imperial']);
export const Lang = v.picklist(['es', 'en']);
export const Module = v.picklist(['audio', 'lights', 'computers', 'video', 'room', 'power', 'document', 'production']);
export const Subject = v.picklist(['stage', 'audio', 'lights', 'electrical', 'control', 'notes', 'background', 'custom']);
export const SuppliedBy = v.picklist(['band', 'venue', 'rental', 'unset']);
export const SignalType = v.picklist(['audio', 'video', 'lightControl', 'network', 'usb', 'midi', 'rf']);

export const TypeRef = v.object({ id: v.pipe(v.string(), v.minLength(1), v.maxLength(80)), version: v.pipe(v.number(), v.integer(), v.minValue(1)) });
const Point = v.object({ x: mm, y: mm });

export const Layer = v.object({
  id,
  name: v.pipe(v.string(), v.maxLength(80)),
  subject: Subject,
  visible: v.optional(v.boolean(), true),
  locked: v.optional(v.boolean(), false),
  dim: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(1)), 0),
});

/** An element the user drew: the markup is checked on every load, so a file cannot carry anything the cleaner would not produce. */
export const CustomItem = v.pipe(
  v.object({
    id,
    name: v.pipe(v.string(), v.minLength(1), v.maxLength(80)),
    layer: v.optional(Subject, 'stage'),
    w: v.pipe(v.number(), v.minValue(10), v.maxValue(100000)),
    d: v.pipe(v.number(), v.minValue(10), v.maxValue(100000)),
    h: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(100000)), 0),
    weightKg: v.optional(v.nullable(v.pipe(v.number(), v.minValue(0))), null),
    powerW: v.optional(v.nullable(v.pipe(v.number(), v.minValue(0))), null),
    viewBox: v.tuple([v.pipe(v.number(), v.finite()), v.pipe(v.number(), v.finite()), v.pipe(v.number(), v.finite(), v.minValue(0.000001)), v.pipe(v.number(), v.finite(), v.minValue(0.000001))]),
    markup: v.pipe(v.string(), v.maxLength(MAX_SVG_BYTES)),
  }),
  v.check((c) => isCleanMarkup(c.markup, c.viewBox), 'custom drawing is not clean'),
);

export const Computer = v.object({
  functions: v.pipe(v.array(v.picklist(['sound', 'video', 'lights', 'network'])), v.minLength(1)),
  os: v.optional(v.picklist(['windows', 'macos', 'linux', 'other']), 'other'),
  programs: v.optional(v.array(v.object({ name: v.pipe(v.string(), v.maxLength(120)), version: text(60), use: text(200) })), []),
  license: text(200),
  dongle: v.optional(v.boolean(), false),
  outputs: v.optional(
    v.array(v.object({ signal: SignalType, connector: v.picklist(['hdmi', 'displayport', 'usbAudio', 'dante', 'dmx', 'midi', 'other']), note: text(200) })),
    [],
  ),
});

export const Luminaire = v.object({
  mountId: v.optional(v.nullable(id), null),
  unit: v.optional(v.nullable(v.number()), null),
  channel: v.optional(v.nullable(v.number()), null),
  dimmer: v.optional(v.nullable(v.number()), null),
  circuit: v.optional(v.nullable(v.number()), null),
  universe: v.optional(v.nullable(v.number()), null),
  address: v.optional(v.nullable(v.number()), null),
  /** Name of the DMX mode of its model; `dmxSlots` is the channel count typed by hand for models without modes. */
  dmxMode: v.optional(v.pipe(v.string(), v.maxLength(60)), ''),
  dmxSlots: v.optional(v.nullable(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(512))), null),
  color: text(40),
  /** A library fixture model id when the user picked one; weight and power then start from it. */
  modelId: v.optional(v.nullable(v.pipe(v.string(), v.maxLength(80))), null),
  /** The lens, angle or lamp of this luminaire as a rider asks for it: "25/50°", "26°", "CP62". Wins over the model's beam. */
  optic: text(40),
  accessories: v.optional(v.array(v.pipe(v.string(), v.maxLength(80))), []),
  focus: v.optional(v.nullable(Point), null),
  notes: text(),
});

/** A connector group of a piece of equipment: what it takes in or puts out, in which format, and how many channels. */
export const Port = v.object({
  id,
  name: v.pipe(v.string(), v.maxLength(60)),
  dir: v.picklist(['in', 'out', 'io']),
  signal: SignalType,
  /** Short free text with suggestions: analogue, AES, Dante, MADI, USB, HDMI, SDI, DMX... */
  format: text(40),
  /** The physical connector, as free text with suggestions: XLR, Jack 6.35, speakON, RJ45, DMX 5... Empty when not said. */
  connector: text(40),
  channels: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(512)), 1),
  note: text(120),
});

export const DeskRole = v.picklist(['foh', 'monitors', 'broadcast', 'other']);
/** A mixing desk of the show. The first of `Show.desks` is the main one; each keeps its own numbering and patch. */
export const Desk = v.object({
  id,
  name: v.pipe(v.string(), v.maxLength(60)),
  role: v.optional(DeskRole, 'foh'),
  model: text(80),
  showFile: text(120),
  /** The console drawn on the plan, when there is one. */
  elementId: v.optional(v.nullable(id), null),
});

export const RackSlot = v.object({ id, name: v.pipe(v.string(), v.maxLength(80)), u: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(20)) });
/** A rack and what is mounted in it, from the top, in rack units. */
export const Rack = v.object({ units: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(60)), slots: v.optional(v.array(RackSlot), []) });

export const PlanElement = v.object({
  id,
  type: TypeRef,
  x: mm,
  y: mm,
  z: v.optional(mm, 0),
  rotation: v.optional(mm, 0),
  flipX: v.optional(v.boolean(), false),
  flipY: v.optional(v.boolean(), false),
  width: v.optional(v.nullable(v.pipe(v.number(), v.minValue(0))), null),
  depth: v.optional(v.nullable(v.pipe(v.number(), v.minValue(0))), null),
  /** Top of a riser or platform above the stage deck, in millimetres; null uses the library's. */
  height: v.optional(v.nullable(v.pipe(v.number(), v.minValue(0))), null),
  layerId: id,
  label: text(LIMITS.label),
  groupId: v.optional(v.nullable(id), null),
  suppliedBy: v.optional(SuppliedBy, 'unset'),
  notes: text(),
  weightKg: v.optional(v.nullable(v.number()), null),
  powerW: v.optional(v.nullable(v.number()), null),
  /** Mains phase (1 to 3) a piece of equipment that is not a light is plugged into; lights take theirs from their circuit. */
  phase: v.optional(v.nullable(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(3))), null),
  computer: v.optional(v.nullable(Computer), null),
  luminaire: v.optional(v.nullable(Luminaire), null),
  /** What the equipment takes in and puts out; empty until the user (or the library) declares it. */
  ports: v.optional(v.array(Port), []),
  rack: v.optional(v.nullable(Rack), null),
  /** Network address of a computer, switch or desk. */
  ip: v.optional(v.pipe(v.string(), v.maxLength(45)), ''),
  /** Where the user put the label, from the centre of the element, in plan millimetres; null lets it place itself. */
  labelAt: v.optional(v.nullable(v.object({ x: mm, y: mm })), null),
});

/** What feeds a channel: a microphone, a DI box, a line-level source, a computer or player, or something else. */
export const SourceKind = v.picklist(['mic', 'di', 'line', 'computer', 'other']);

export const InputChannel = v.object({
  id,
  number: v.pipe(v.number(), v.integer(), v.minValue(1)),
  shortName: v.optional(v.pipe(v.string(), v.maxLength(16)), ''),
  /** What the user typed or picked for the device: a known mic or DI model id, or free text. */
  mic: text(80),
  /** The kind of source; null leaves it to the device (a known DI is a DI, anything else a microphone). */
  kind: v.optional(v.nullable(SourceKind), null),
  stand: text(80),
  phantom: v.optional(v.boolean(), false),
  insert: text(80),
  /** Where it plugs in: stagebox and port, for example "SB A 12". */
  patch: v.optional(v.pipe(v.string(), v.maxLength(24)), ''),
  /** The row on each desk but the main one (or instead of the main one's default): its channel number there, null when it is not sent, and where it plugs in. */
  assign: v.optional(v.record(id, v.object({ number: v.nullable(v.pipe(v.number(), v.integer(), v.minValue(1))), patch: v.optional(v.pipe(v.string(), v.maxLength(24)), '') })), {}),
  stereoPairWith: v.optional(v.nullable(id), null),
  sourceElementId: v.optional(v.nullable(id), null),
  notes: text(),
});

export const MixLevel = v.picklist(['low', 'normal', 'high']);

/** How one lighting universe travels from the control position to the stage. */
export const UniverseInfo = v.object({
  protocol: v.optional(v.picklist(['dmx', 'sacn', 'artnet']), 'dmx'),
  /** The number it has on the network: an sACN universe, or Art-Net net:subnet:universe. */
  net: text(24),
  /** Where it comes out on stage. */
  output: text(80),
});

export const Output = v.object({
  id,
  number: v.pipe(v.number(), v.integer(), v.minValue(1)),
  /** The desk the mix comes out of; absent is the main desk. */
  deskId: v.optional(v.nullable(id), null),
  kind: v.picklist(['wedge', 'iem', 'main', 'send']),
  stereo: v.optional(v.boolean(), false),
  aux: text(40),
  sourceElementId: v.optional(v.nullable(id), null),
  /** Who listens to this mix. */
  who: text(80),
  /** Channel id to how much of it this mix asks for; a channel that is absent is not sent. */
  mix: v.optional(v.record(id, MixLevel), {}),
  notes: text(),
});

export const Connection = v.object({
  id,
  from: id,
  to: id,
  signal: SignalType,
  connector: text(40),
  lengthMm: v.optional(v.nullable(v.pipe(v.number(), v.minValue(0))), null),
  /** A radio or other link with no cable: it has no length, is not in the cable list and is drawn dotted. */
  wireless: v.optional(v.boolean()),
  label: text(80),
  /** The numbered input an audio cable arrives at; the channels it carries take their patch from it. */
  toPort: v.optional(v.nullable(v.pipe(v.number(), v.integer(), v.minValue(1))), null),
  /** The ports of the two elements it joins, when they declare them. */
  fromPortId: v.optional(v.nullable(id), null),
  toPortId: v.optional(v.nullable(id), null),
  /** How many channels travel (2 is a stereo pair, 8 a drum loom); null means `lines`. */
  channels: v.optional(v.nullable(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(512))), null),
  /** What a video link carries, as text: "1920x1080 50p". */
  format: text(40),
  /** The channels are left and right pairs. */
  stereo: v.optional(v.boolean(), false),
  /** Lines the cable carries from that port on: a drum loom is one cable with 8 lines. */
  lines: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(64)), 1),
});

export const Mount = v.object({
  id,
  kind: v.picklist(['bar', 'pipe', 'truss', 'boom', 'floor']),
  name: v.pipe(v.string(), v.maxLength(80)),
  from: Point,
  to: Point,
  heightMm: v.optional(mm, 0),
  maxLoadKg: v.optional(v.nullable(v.number()), null),
});

export const Electrical = v.object({
  circuits: v.optional(v.array(v.object({ id, number: v.number(), phase: v.optional(v.nullable(v.number()), null) })), []),
  dimmers: v.optional(v.array(v.object({ id, number: v.number(), maxW: v.optional(v.nullable(v.number()), null) })), []),
  phases: v.optional(v.array(v.object({ id, name: v.pipe(v.string(), v.maxLength(20)), breakerA: v.optional(v.nullable(v.number()), null) })), []),
});

export const Stage = v.object({
  shape: v.variant('kind', [
    v.object({ kind: v.literal('rect'), width: v.pipe(v.number(), v.minValue(1)), depth: v.pipe(v.number(), v.minValue(1)), prosceniumWidth: v.optional(v.nullable(v.number()), null) }),
    v.object({ kind: v.literal('polygon'), points: v.pipe(v.array(Point), v.minLength(3)), prosceniumWidth: v.optional(v.nullable(v.number()), null) }),
  ]),
  height: v.optional(mm, 0),
  /** Height of the proscenium opening above the deck, for the side section. */
  prosceniumHeight: v.optional(v.nullable(v.pipe(v.number(), v.minValue(0))), null),
  referenceLines: v.optional(v.object({ center: v.optional(v.boolean(), true), plaster: v.optional(v.boolean(), true), proscenium: v.optional(v.boolean(), true) }), {}),
  background: v.optional(
    v.nullable(v.object({ file: v.string(), x: mm, y: mm, scale: v.pipe(v.number(), v.minValue(0.000001)), opacity: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(1)), 0.4), locked: v.optional(v.boolean(), true) })),
    null,
  ),
});

export const Region = v.object({
  code: v.pipe(v.string(), v.maxLength(8)),
  voltage: v.pipe(v.number(), v.minValue(LIMITS.voltage.min), v.maxValue(LIMITS.voltage.max)),
  plug: text(40),
});

export const Contact = v.object({ id, role: text(80), name: text(120), phone: text(60), email: text(120), hidden: v.optional(v.array(v.picklist(['role', 'name', 'phone', 'email'])), []) });
export const ScheduleItem = v.object({ id, time: text(10), what: text(200), kind: v.optional(v.picklist(['day', 'build']), 'day') });
export const TitleBlock = v.object({ production: text(120), author: text(120), venue: text(120), logo: v.optional(v.nullable(v.string()), null) });
export const WorkNote = v.object({ id, text: text(), done: v.optional(v.boolean(), false), refId: v.optional(v.nullable(id), null) });
export const ReportConfig = v.object({
  id,
  kind: v.pipe(v.string(), v.maxLength(40)),
  /** Heading of the page; empty uses the name of the report kind. */
  title: text(80),
  columns: v.optional(v.array(v.pipe(v.string(), v.maxLength(40))), []),
  landscape: v.optional(v.boolean(), false),
  scale: v.optional(v.nullable(v.number()), null),
  layerPreset: v.optional(v.array(id), []),
  /** Luminaire tags on a plan sheet; unset takes the default of the kind. */
  tags: v.optional(v.boolean()),
});
export const RevisionMeta = v.object({ number: v.pipe(v.number(), v.integer(), v.minValue(1)), date: v.string(), note: text(), changes: v.optional(v.array(v.pipe(v.string(), v.maxLength(LIMITS.revisionChange))), []) });
export const ViewSettings = v.object({ grid: v.optional(v.boolean(), true), gridMm: v.optional(v.pipe(v.number(), v.minValue(1)), 500), links: v.optional(v.boolean(), true), linkStyle: v.optional(v.picklist(['routed', 'straight']), 'routed'), labels: v.optional(v.boolean(), true), outlines: v.optional(v.boolean(), true), rp2Lights: v.optional(v.boolean(), false) });

export const SetlistItem = v.object({ id, title: v.pipe(v.string(), v.maxLength(160)), comment: text(200), seconds: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(LIMITS.listSeconds)), 0) });

/** What the artist asks of the venue for the day: structured, not free-form (docs/investigacion.md, section on hospitality). */
export const Hospitality = v.object({
  dressingRooms: v.optional(v.nullable(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(LIMITS.dressingRooms))), null),
  dressingNotes: text(),
  meals: v.optional(v.nullable(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(LIMITS.meals))), null),
  dietary: text(),
  cateringNotes: text(),
  afterShowMeal: v.optional(v.boolean(), false),
  busStock: v.optional(v.boolean(), false),
  supplies: text(),
  transport: text(),
  lodging: text(),
  localTransport: text(),
  cashInstead: v.optional(v.boolean(), false),
  cashAmount: text(60),
});

/** The business terms that travel with the rider. Text fields: the app records them, it does not judge them. */
export const Contract = v.object({
  fee: text(120),
  deposit: text(120),
  payment: text(300),
  cancellation: text(500),
  insurance: text(300),
  setLengthMin: v.optional(v.nullable(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(LIMITS.setLengthMin))), null),
  crew: text(300),
  other: text(),
});

/** Facts about the one event this show is for. Several dates are several shows (decided 2026-10-29). */
export const EventInfo = v.object({ venueAddress: text(300), parking: text(300), notes: text() });

export const SetlistKind = v.picklist(['setlist', 'runOrder', 'programme']);
export const DocSection = v.picklist(['cover', 'contacts', 'schedule', 'build', 'plan', 'lightPlan', 'inputs', 'outputs', 'computers', 'video', 'lights', 'rigging', 'magic', 'racks', 'cables', 'dmx', 'electrical', 'setlist', 'hospitality', 'contract', 'notes', 'revisions']);
export const DocumentConfig = v.object({
  template: v.optional(v.picklist(['concert', 'theatre', 'av', 'custom']), 'concert'),
  /** The sections of a custom document; the other templates have their own list. */
  sections: v.optional(v.array(DocSection), []),
  /** Print scale of the plan as 1:N, or null to fit the page. */
  planScale: v.optional(v.nullable(v.pipe(v.number(), v.minValue(1))), null),
  /** The legend of item symbols under the plan; absent counts as on. */
  planLegend: v.optional(v.boolean()),
  /** The channel list: horizontal pages, and how many blocks side by side (automatic fits it on one page). */
  inputs: v.optional(v.object({ landscape: v.optional(v.boolean(), false), blocks: v.optional(v.union([v.literal('auto'), v.literal(1), v.literal(2), v.literal(3), v.literal(4)]), 'auto') }), {}),
});

export const Show = v.object({
  formatVersion: v.literal(FORMAT_VERSION),
  name: v.pipe(v.string(), v.maxLength(LIMITS.showName)),
  lang: Lang,
  units: v.optional(Units, 'metric'),
  paper: v.optional(Paper, 'A4'),
  modules: v.array(Module),
  date: v.optional(v.string(), ''),
  revision: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1)), 1),
  region: Region,
  /** Model and show file of the main desk; mirrors `desks[0]` when there is one. */
  desk: v.optional(v.object({ model: text(80), showFile: text(120) }), {}),
  desks: v.optional(v.array(Desk), []),
  stage: Stage,
  layers: v.array(Layer),
  customItems: v.optional(v.record(id, CustomItem), {}),
  elements: v.record(id, PlanElement),
  channels: v.optional(v.record(id, InputChannel), {}),
  outputs: v.optional(v.record(id, Output), {}),
  connections: v.optional(v.record(id, Connection), {}),
  mounts: v.optional(v.record(id, Mount), {}),
  /** By universe number; a universe that is absent is plain DMX with nothing else said. */
  universes: v.optional(v.record(v.string(), UniverseInfo), {}),
  electrical: v.optional(Electrical, {}),
  contacts: v.optional(v.array(Contact), []),
  schedule: v.optional(v.array(ScheduleItem), []),
  titleBlock: v.optional(TitleBlock, {}),
  workNotes: v.optional(v.array(WorkNote), []),
  /** The magic sheet's own arrangement: luminaire id to a position in millimetres; no entry means the plan position. */
  magicLayout: v.optional(v.record(id, Point), {}),
  /** Warnings the user chose to silence, by key (rule and thing). */
  muted: v.optional(v.array(v.pipe(v.string(), v.maxLength(120))), []),
  reports: v.optional(v.array(ReportConfig), []),
  revisions: v.optional(v.array(RevisionMeta), []),
  view: v.optional(ViewSettings, {}),
  document: v.optional(DocumentConfig, {}),
  /** What the list of items is called and for: a band's setlist, a play's run of show or a conference programme. */
  setlistKind: v.optional(SetlistKind, 'setlist'),
  setlist: v.optional(v.array(SetlistItem), []),
  /** Notes about the whole show, printed at the start of the Notes section. */
  notes: text(5000),
  hospitality: v.optional(Hospitality, {}),
  contract: v.optional(Contract, {}),
  event: v.optional(EventInfo, {}),
  /** Last number given per id prefix, so ids stay sequential and stable. */
  counters: v.optional(v.record(v.string(), v.number()), {}),
});

export type Show = v.InferOutput<typeof Show>;
export type DocumentConfig = v.InferOutput<typeof DocumentConfig>;
export type SetlistItem = v.InferOutput<typeof SetlistItem>;
export type Hospitality = v.InferOutput<typeof Hospitality>;
export type Contract = v.InferOutput<typeof Contract>;
export type EventInfo = v.InferOutput<typeof EventInfo>;
export type PlanElement = v.InferOutput<typeof PlanElement>;
export type CustomItem = v.InferOutput<typeof CustomItem>;
export type SourceKind = v.InferOutput<typeof SourceKind>;
export type SetlistKind = v.InferOutput<typeof SetlistKind>;
export type Port = v.InferOutput<typeof Port>;
export type Desk = v.InferOutput<typeof Desk>;
export type Layer = v.InferOutput<typeof Layer>;
export type Subject = v.InferOutput<typeof Subject>;
export type ReportConfig = v.InferOutput<typeof ReportConfig>;
export type InputChannel = v.InferOutput<typeof InputChannel>;
export type Output = v.InferOutput<typeof Output>;
export type MixLevel = v.InferOutput<typeof MixLevel>;
export type UniverseInfo = v.InferOutput<typeof UniverseInfo>;
export type Connection = v.InferOutput<typeof Connection>;
export type Mount = v.InferOutput<typeof Mount>;
export type Computer = v.InferOutput<typeof Computer>;
export type Luminaire = v.InferOutput<typeof Luminaire>;
export type SignalType = v.InferOutput<typeof SignalType>;
export type Module = v.InferOutput<typeof Module>;
export type RevisionMeta = v.InferOutput<typeof RevisionMeta>;
export type Rack = v.InferOutput<typeof Rack>;
export type RackSlot = v.InferOutput<typeof RackSlot>;
export type WorkNote = v.InferOutput<typeof WorkNote>;

export const parseShow = (raw: unknown): Show => v.parse(Show, raw);
export const safeParseShow = (raw: unknown) => v.safeParse(Show, raw);
