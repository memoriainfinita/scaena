// Application state: signals over the show's history. The model itself stays plain data (src/model).
import { signal } from '@preact/signals';
import { lang, resolveLang, t, type Lang } from '../i18n/index.ts';
import { showFromPackage, withHistory } from '../library/apply.ts';
import { packageById } from '../library/packages.ts';
import { regionByCode } from '../library/regions.ts';
import { History } from '../model/history.ts';
import { translatePackageText } from '../library/translate.ts';
import { addChannel } from '../model/audio.ts';
import { emptyLuminaire } from '../model/lights.ts';
import { UnsupportedFormat } from '../model/migrate.ts';
import { newShow } from '../model/new.ts';
import { addElement, emptyComputer, freeSpot, updateElement } from '../model/ops.ts';
import { safeParseShow, type Module, type PlanElement, type Show } from '../model/schema.ts';
import { repairShow } from '../model/repair.ts';
import { restore } from '../model/revisions.ts';
import { stageCentre } from '../model/stage.ts';
import { LIMITS } from '../model/limits.ts';
import { packShow, unpackShow } from '../model/archive.ts';
import { setCustomSource } from '../library/custom.ts';
import { itemById } from '../library/items.ts';
import { fillPortsFromLibrary } from '../library/ports-data.ts';
import { autosave, ConflictError, getLastShow, listShows, openLibrary, readRevisionData, readShow, saveRevisionData, saveShow, setLastShow, writeShowNow } from './storage.ts';

export type ViewId = 'plan' | 'equipment' | 'inputs' | 'outputs' | 'lights' | 'production' | 'reports' | 'document';
export const VIEWS: readonly ViewId[] = ['plan', 'equipment', 'inputs', 'outputs', 'lights', 'production', 'reports', 'document'];
export type Dialog = 'customItem' | 'settings' | 'export' | 'app' | 'help' | 'issues' | 'background' | 'revisions' | 'menu' | null;
export type Theme = 'auto' | 'light' | 'dark';

export interface Settings {
  theme: Theme;
  lang: 'auto' | Lang;
  /** What a new show starts with; each show can change them afterwards. */
  units: Show['units'];
  paper: Show['paper'];
  region: string;
}

const SETTINGS_KEY = 'scaena:settings';
const DEFAULT_SETTINGS: Settings = { theme: 'auto', lang: 'auto', units: 'metric', paper: 'A4', region: 'ES' };

function readSettings(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as Partial<Settings>;
    return {
      theme: raw.theme === 'light' || raw.theme === 'dark' ? raw.theme : 'auto',
      lang: raw.lang === 'es' || raw.lang === 'en' ? raw.lang : 'auto',
      units: raw.units === 'imperial' ? 'imperial' : 'metric',
      paper: raw.paper === 'A3' || raw.paper === 'Letter' || raw.paper === 'Tabloid' ? raw.paper : 'A4',
      region: typeof raw.region === 'string' && regionByCode(raw.region) ? raw.region : 'ES',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export const settings = signal<Settings>(readSettings());

export function applySettings(next: Settings): void {
  settings.value = next;
  lang.value = resolveLang(next.lang, globalThis.navigator?.languages ?? []);
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // Private mode or blocked storage: the settings apply for this session only.
  }
}
lang.value = resolveLang(settings.value.lang, globalThis.navigator?.languages ?? []);

/** Where the open show stands with the local library: `off` when this browser keeps none. */
export type SaveState = 'saved' | 'pending' | 'saving' | 'error' | 'off';

/** One open show with its history and its place in the local library. */
/** The names of the images a show uses. */
const imagesOf = (show: Show): string[] => [show.stage.background?.file, show.titleBlock.logo].filter((f): f is string => !!f);
/** The show in the copy of a revision; nothing when the copy cannot be read. */
function readable(data: Uint8Array): Show[] {
  try {
    return [restore(data)];
  } catch {
    return [];
  }
}

export class Session {
  readonly show;
  readonly canUndo = signal(false);
  readonly canRedo = signal(false);
  readonly saveState;
  /** Why the last save failed, while `saveState` is `error`. */
  readonly saveError = signal<string | null>(null);
  /** How many values were cut or clamped to fit the file format, when it was opened or at a save; the editor says so until dismissed. */
  readonly trimmed;
  private readonly history: History<Show>;
  private readonly saver;
  private channel: BroadcastChannel | null = null;
  /** Another tab saved this show after this one read it: this tab does not write over it. */
  private conflict = false;
  /** Stops listening to the other tabs; the session is being replaced. */
  dispose(): void {
    this.channel?.close();
    this.channel = null;
  }
  /**
   * The `updated` of every stored copy this tab has read or written. All of them, not only the last: leaving the page writes
   * while an ordinary save may still be on its way, and a write can fail after its stamp is known.
   */
  private readonly own = new Set<number>();
  private announce(updated: number): void {
    this.own.add(updated);
    try {
      this.channel?.postMessage({ id: this.id, updated });
    } catch {
      // A closed channel: nothing to tell.
    }
  }
  /** The library once it is open, to write without waiting when the page is being left. */
  private dbNow: IDBDatabase | null = null;

  constructor(
    initial: Show,
    readonly id: string,
    private readonly db: Promise<IDBDatabase> | null,
    private readonly images: Record<string, Uint8Array> = {},
    repaired = 0,
    /** The `updated` of the stored copy the show was read from; null for a show not stored yet. */
    stamp: number | null = null,
  ) {
    if (stamp !== null) this.own.add(stamp);
    // Other tabs say when they save this show, so that leaving (which cannot wait to read) does not erase their work.
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel('scaena-saves');
      this.channel.onmessage = (e: MessageEvent) => {
        if (e.data?.id === this.id && !this.own.has(e.data.updated)) this.conflict = true;
      };
    }
    this.history = new History(initial);
    this.show = signal(initial);
    this.trimmed = signal(repaired);
    this.saveState = signal<SaveState>(db ? 'saved' : 'off');
    db?.then(
      (d) => (this.dbNow = d),
      () => undefined,
    );
    this.saver = autosave(
      async () => {
        if (!this.db) return;
        this.saveState.value = 'saving';
        try {
          const show = this.savable();
          const db = await this.db;
          this.announce(await saveShow(db, this.id, show, this.storedImages(show), 'show', this.own));
          await setLastShow(db, this.id);
          this.saveError.value = null;
          // A change made while this one was being written is still waiting for its own save.
          this.saveState.value = this.history.state === show ? 'saved' : 'pending';
        } catch (e) {
          if (e instanceof ConflictError) this.conflict = true;
          this.saveError.value = e instanceof ConflictError ? t('save.conflict') : e instanceof Error ? e.message : String(e);
          this.saveState.value = 'error';
          throw e;
        }
      },
      () => !this.db,
    );
  }

  /**
   * The images the library keeps with the show: those it still uses. A show with saved revisions keeps them all, because a
   * restored revision may name an image the present show no longer does. The session itself keeps every one, for undo.
   */
  private storedImages(show: Show): Record<string, Uint8Array> {
    return show.revisions.length > 0 ? this.images : this.pickImages(imagesOf(show));
  }
  private pickImages(names: Iterable<string>): Record<string, Uint8Array> {
    const used = new Set(names);
    return Object.fromEntries(Object.entries(this.images).filter(([name]) => used.has(name)));
  }

  private sync(): void {
    this.show.value = this.history.state;
    this.canUndo.value = this.history.canUndo;
    this.canRedo.value = this.history.canRedo;
    if (this.db) this.saveState.value = 'pending';
    this.saver.schedule();
  }

  /**
   * The show as it can be written: nothing leaves for the library or for a file that could not be read back. A show that only
   * breaks a limit of the format is mended first (as one undo step, counted in `trimmed`); any other fault is an error.
   */
  private savable(): Show {
    const current = this.history.state;
    const checked = safeParseShow(current);
    if (checked.success) return current;
    const mended = repairShow(current);
    if (!mended) {
      const issue = checked.issues[0];
      throw new Error(`${(issue.path ?? []).map((p) => String(p.key)).join('.')}: ${issue.message}`);
    }
    this.history.set(mended.show);
    this.show.value = this.history.state;
    this.canUndo.value = this.history.canUndo;
    this.canRedo.value = this.history.canRedo;
    this.trimmed.value += mended.fixed.length;
    return mended.show;
  }

  /** Apply a change as one undo step. */
  commit(fn: (s: Show) => Show): void {
    this.history.set(fn(this.history.state));
    this.sync();
  }

  private gesture: (() => void) | null = null;
  /** A drag that commits on every move is one undo step: begin it on pointer down and end it on pointer up. */
  beginGesture(): void {
    this.gesture ??= this.history.hold();
  }
  /** Closes the step. What the drag changed is already shown and waiting for its save, so only the undo state moves. */
  endGesture(): void {
    const release = this.gesture;
    if (!release) return;
    this.gesture = null;
    release();
    this.canUndo.value = this.history.canUndo;
    this.canRedo.value = this.history.canRedo;
  }

  group<R>(fn: () => R): R {
    const r = this.history.group(fn);
    this.sync();
    return r;
  }

  undo(): void {
    this.endGesture(); // a drag still open is a step of its own
    if (this.history.undo()) this.sync();
  }
  redo(): void {
    this.endGesture();
    if (this.history.redo()) this.sync();
  }
  /** Writes at once whatever is waiting to be saved. */
  flush(): Promise<void> {
    return this.saver.flush();
  }
  /**
   * The page is being hidden or left: a change still waiting is written before this returns, because the browser may not
   * run anything that waits. The ordinary save follows if the page lives on, and keeps the state in step.
   */
  leave(): void {
    if (this.dbNow && this.saveState.value === 'pending' && !this.conflict) {
      try {
        const show = this.savable();
        this.announce(writeShowNow(this.dbNow, this.id, show, this.storedImages(show)));
      } catch {
        // The ordinary save below reports what went wrong.
      }
    }
    void this.flush().catch(() => undefined);
  }
  /** Tries again a save that failed. */
  retrySave(): Promise<void> {
    this.saver.retry();
    return this.saver.flush();
  }
  /** The `.scaena` bytes of the current state: only the images the show still uses, and the given copies of revisions with theirs. */
  toFile(revisions: Record<number, Uint8Array> = {}): Uint8Array {
    const show = this.savable();
    const names = [show, ...Object.values(revisions).flatMap(readable)].flatMap(imagesOf);
    return packShow(show, this.pickImages(names), revisions);
  }
  /** The `.scaena` bytes with the stored copy of every revision the show lists; those this browser does not have are left out. */
  async toFileWithRevisions(): Promise<Uint8Array> {
    const revisions: Record<number, Uint8Array> = {};
    for (const r of this.savable().revisions) {
      const data = await this.loadRevision(r.number).catch(() => undefined);
      if (data) revisions[r.number] = data;
    }
    return this.toFile(revisions);
  }

  /** True when this browser keeps a local library, which revisions need. */
  get canKeepRevisions(): boolean {
    return this.db !== null;
  }
  async storeRevision(n: number, data: Uint8Array): Promise<void> {
    if (!this.db) throw new Error('no local library');
    await saveRevisionData(await this.db, this.id, n, data);
  }
  async loadRevision(n: number): Promise<Uint8Array | undefined> {
    return this.db ? readRevisionData(await this.db, this.id, n) : undefined;
  }

  private readonly urls = new Map<string, string>();
  /** Keeps an imported image with the show; it is saved with it. Images stay until export so undo can bring one back. */
  addImage(name: string, bytes: Uint8Array): void {
    this.images[name] = bytes;
  }
  /** Every image kept with the show, by name. */
  allImages(): Record<string, Uint8Array> {
    return this.images;
  }
  imageBytes(name: string): Uint8Array | undefined {
    return this.images[name];
  }
  /** A blob URL for an image of the show, made once and kept for the session. */
  imageUrl(name: string): string | null {
    const cached = this.urls.get(name);
    if (cached) return cached;
    const bytes = this.images[name];
    if (!bytes) return null;
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'image/png' }));
    this.urls.set(name, url);
    return url;
  }
}

export const session = signal<Session | null>(null);
setCustomSource(() => session.value?.show.value.customItems ?? {});
export const view = signal<ViewId>('plan');
export const selection = signal<string[]>([]);
export const dialog = signal<Dialog>(null);
/** On a narrow screen the library and the inspector are sheets over the plan; at most one is open. */
export const sheet = signal<'library' | 'inspector' | null>(null);
export const recents = signal<{ id: string; name: string; updated: number }[]>([]);
/** Why a show did not open: it is of a later scaena, or it is damaged (a file, or a show stored in this browser) with the reason. */
export type StartError = 'newer' | { stored: boolean; reason: string };
export const startError = signal<StartError | null>(null);

let dbPromise: Promise<IDBDatabase> | null = null;
/** The local library, or null when this browser has none (private mode): the app then works without saving. */
export function library(): Promise<IDBDatabase> | null {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === 'undefined') return null;
  dbPromise = openLibrary();
  dbPromise.catch(() => {
    dbPromise = null;
  });
  return dbPromise;
}
/** For tests: use a given database promise, or none. */
export function setLibrary(p: Promise<IDBDatabase> | null): void {
  dbPromise = p;
}

const newId = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function open(show: Show, id = newId(), images: Record<string, Uint8Array> = {}, repaired = 0, stamp: number | null = null): Session {
  const s = new Session(show, id, library(), images, repaired, stamp);
  session.value?.dispose();
  session.value = s;
  selection.value = [];
  view.value = 'plan';
  dialog.value = null;
  startError.value = null;
  s.commit((x) => x); // no-op: keeps the first save scheduled
  void s.flush().catch(() => undefined);
  return s;
}

export function startFromPackage(pkgId: string, name: string): void {
  const pkg = packageById(pkgId);
  if (!pkg) throw new Error(`unknown package ${pkgId}`);
  const { show, stored } = withHistory(pkg, withDefaults(showFromPackage(pkg, name, lang.value)));
  const s = open(show, undefined, pkg.images?.() ?? {});
  for (const r of stored) void s.storeRevision(r.number, r.data).catch(() => undefined);
}

/** A new show starts with the units, paper and region chosen in the app settings. */
function withDefaults(show: Show): Show {
  const d = settings.value;
  const region = regionByCode(d.region);
  return {
    ...show,
    units: d.units,
    paper: d.paper,
    region: region && region.code !== show.region.code ? { code: region.code, voltage: region.voltage, plug: region.plugs.join(', ') } : show.region,
  };
}

export function startEmpty(name: string, modules: Module[] = ['audio', 'document']): void {
  open(withDefaults({ ...newShow(name, modules), lang: lang.value }));
}

export function openFileBytes(bytes: Uint8Array): void {
  try {
    const { show, images, repaired, revisions } = unpackShow(bytes);
    const s = open(show, undefined, images, repaired);
    for (const [n, data] of Object.entries(revisions)) void s.storeRevision(Number(n), data).catch(() => undefined);
  } catch (e) {
    startError.value = e instanceof UnsupportedFormat && e.newer ? 'newer' : { stored: false, reason: e instanceof Error ? e.message : String(e) };
  }
}

export async function openStored(id: string): Promise<void> {
  const db = library();
  if (!db) return;
  const r = await readShow(await db, id);
  if (!r) return;
  if (!r.ok) {
    startError.value = r.newer ? 'newer' : { stored: true, reason: r.error };
    return;
  }
  open(r.show, id, r.images, r.repaired, r.updated);
}

export async function refreshRecents(): Promise<void> {
  const db = library();
  if (!db) return;
  try {
    recents.value = (await listShows(await db)).slice(0, 8);
  } catch {
    recents.value = [];
  }
}

/** On start: reopen the last show if there is one (decision 6). */
export async function reopenLast(): Promise<boolean> {
  const db = library();
  if (!db) return false;
  try {
    const d = await db;
    const id = await getLastShow(d);
    if (!id) return false;
    const r = await readShow(d, id);
    if (!r) return false;
    if (!r.ok) {
      // The start screen shows instead, and says why the last show did not come back.
      startError.value = r.newer ? 'newer' : { stored: true, reason: r.error };
      return false;
    }
    open(r.show, id, r.images, r.repaired, r.updated);
    return true;
  } catch {
    return false;
  }
}

/**
 * Saves what is waiting when the page is hidden or left: the last change must not depend on the autosave delay.
 * Measured on 2026-11-16 in Firefox and Chrome: on a reload, a write to IndexedDB started in `beforeunload` is kept, and one
 * started in `pagehide` or in the `visibilitychange` of the same unload is dropped. On a phone `beforeunload` may never
 * come, but the page is hidden first while it is still alive (another app, the home screen), and that write completes.
 */
export function saveOnLeave(win: Window = window): void {
  const now = () => session.value?.leave();
  win.addEventListener('beforeunload', now);
  win.addEventListener('pagehide', now);
  win.document.addEventListener('visibilitychange', () => {
    if (win.document.visibilityState === 'hidden') now();
  });
}

export async function goHome(): Promise<void> {
  const s = session.value;
  if (s) await s.flush().catch(() => undefined);
  session.value = null;
  selection.value = [];
  await refreshRecents();
}

// ---- edits used by the shell ----

/** Width in pixels of a side panel on wide screens: dragged from its edge, remembered in this browser. */
export interface Pane {
  width: { value: number };
  min: number;
  max: number;
  set: (w: number) => void;
}
function pane(key: string, def: number, min: number, max: number): Pane {
  const read = (): number => {
    try {
      const n = Number(localStorage.getItem(key));
      return Number.isFinite(n) && n >= min && n <= max ? n : def;
    } catch {
      return def;
    }
  };
  const width = signal<number>(read());
  return {
    width,
    min,
    max,
    set(w) {
      width.value = Math.round(Math.min(max, Math.max(min, w)));
      try {
        localStorage.setItem(key, String(width.value));
      } catch {
        /* the width is only a convenience */
      }
    },
  };
}
export const inspectorPane = pane('scaena.inspectorWidth2', 360, 280, 600);
export const libraryPane = pane('scaena.libraryWidth', 280, 200, 480);

/** Custom layer being dragged in the layers list. */
export const dragLayer = signal<string | null>(null);
/** Layer that receives new library items; null means each item goes to the layer of its own kind. */
export const activeLayer = signal<string | null>(null);

/**
 * Places a library item: where the user dropped it, or in the first free spot near the middle of the stage. An item that
 * comes with suggested channels (a drum kit, a vocal mic) also adds them to the input list, tied to it, in the same undo step.
 */
export function addFromLibrary(itemId: string, at?: { x: number; y: number }): string | null {
  const s = session.value;
  const item = itemById(itemId);
  if (!s || !item) return null;
  let created: PlanElement | null = null;
  s.commit((show) => {
    const chosen = activeLayer.value ? show.layers.find((l) => l.id === activeLayer.value && !l.locked) : undefined;
    const layer = chosen ?? show.layers.find((l) => l.subject === item.layer);
    if (!layer) return show;
    const [next, el] = addElement(show, {
      type: { id: item.id, version: item.version },
      ...(at ? snapPoint(show, at) : freeSpot(show, stageCentre(show).x, stageCentre(show).y)),
      layerId: layer.id,
      ...(item.id === 'power.outlet' ? { label: [show.region.voltage ? `${show.region.voltage} V` : '', show.region.plug].filter(Boolean).join(' · ') } : {}),
      computer: item.symbol === 'laptop' ? emptyComputer() : null,
      powerW: item.powerW,
      luminaire: item.layer === 'lights' && item.category === 'light' ? emptyLuminaire() : null,
    });
    created = el;
    let out = fillPortsFromLibrary(next, el.id);
    if (show.modules.includes('audio')) {
      for (const sc of item.suggestedChannels ?? []) {
        [out] = addChannel(out, { shortName: translatePackageText(sc.name, show.lang).slice(0, 16), mic: translatePackageText(sc.mic, show.lang), stand: translatePackageText(sc.stand, show.lang), phantom: sc.phantom, sourceElementId: el.id });
      }
    }
    return out;
  });
  const c = created as PlanElement | null;
  if (c) selection.value = [c.id];
  return c?.id ?? null;
}

function snapPoint(show: Show, p: { x: number; y: number }): { x: number; y: number } {
  const step = show.view.grid ? show.view.gridMm : 10;
  return { x: Math.round(p.x / step) * step, y: Math.round(p.y / step) * step };
}

/** The layers every show starts with; their names are translated, any other layer has the name its author gave it. */
export const DEFAULT_LAYER_IDS = new Set(['l-stage', 'l-audio', 'l-lights', 'l-electrical', 'l-control', 'l-notes', 'l-background']);

export function setElementField(id: string, patch: Partial<Omit<PlanElement, 'id'>>): void {
  session.value?.commit((show) => updateElement(show, id, patch));
}

/** Swaps the kind of the selected elements for another item of the same category; label, place, channels, cables, lights, computer and notes stay as they are. */
export function setElementType(ids: string[], itemId: string): void {
  const item = itemById(itemId);
  if (!item) return;
  session.value?.commit((show) => {
    const elements = { ...show.elements };
    for (const id of ids) {
      const el = elements[id];
      const old = el && itemById(el.type.id);
      // A power the user never changed follows the new type; one they typed stays.
      if (el && old && old.category === item.category) elements[id] = { ...el, type: { id: item.id, version: item.version }, ...(el.powerW === old.powerW ? { powerW: item.powerW } : {}) };
    }
    return { ...show, elements };
  });
}

export function setLayerFlag(layerId: string, flag: 'visible' | 'locked', value: boolean): void {
  session.value?.commit((show) => ({ ...show, layers: show.layers.map((l) => (l.id === layerId ? { ...l, [flag]: value } : l)) }));
}

export function renameShow(name: string): void {
  session.value?.commit((show) => ({ ...show, name: name.slice(0, LIMITS.showName) }));
}

export interface ShowSettings {
  modules: Module[];
  regionCode: string;
  voltage: number;
  paper: Show['paper'];
  units: Show['units'];
  lang: Show['lang'];
  stageWidthM: number;
  stageDepthM: number;
  /** Height of the stage deck above the hall floor, in metres. */
  stageHeightM?: number;
  /** Free-form floor plan in metres; when it has three or more points the stage becomes a polygon, else a rectangle. */
  stagePolygonM?: { x: number; y: number }[] | null;
  /** Width of the proscenium opening in metres, or null for none. */
  prosceniumM?: number | null;
  /** Height of the proscenium opening above the deck in metres, or null when not set; drawn in the side section. */
  prosceniumHeightM?: number | null;
  referenceLines?: Show['stage']['referenceLines'];
  gridMm?: number;
}

function stageShape(shape: Show['stage']['shape'], p: ShowSettings): Show['stage']['shape'] {
  const poly = p.stagePolygonM;
  const opening = (width: number): number | null => (p.prosceniumM === undefined ? (shape.prosceniumWidth === null ? null : Math.min(width, shape.prosceniumWidth)) : p.prosceniumM === null ? null : Math.min(width, Math.round(p.prosceniumM * 1000)));
  if (poly && poly.length >= 3) {
    const points = poly.map((q) => ({ x: Math.round(q.x * 1000), y: Math.round(q.y * 1000) }));
    return { kind: 'polygon', points, prosceniumWidth: opening(Math.max(...points.map((q) => q.x)) - Math.min(...points.map((q) => q.x))) };
  }
  const width = Math.round(p.stageWidthM * 1000);
  const depth = Math.round(p.stageDepthM * 1000);
  return { kind: 'rect', width, depth, prosceniumWidth: opening(width) };
}

export function applyShowSettings(p: ShowSettings): void {
  session.value?.commit((show) => {
    const region = regionByCode(p.regionCode);
    const shape = show.stage.shape;
    return {
      ...show,
      modules: p.modules,
      paper: p.paper,
      units: p.units,
      lang: p.lang,
      region: { code: p.regionCode, voltage: Number.isFinite(p.voltage) ? Math.min(LIMITS.voltage.max, Math.max(LIMITS.voltage.min, p.voltage)) : show.region.voltage, plug: show.region.code === p.regionCode ? show.region.plug : (region?.plugs.join(', ') ?? '') },
      stage: {
        ...show.stage,
        shape: stageShape(shape, p),
        height: p.stageHeightM === undefined ? show.stage.height : Math.max(0, Math.round(p.stageHeightM * 1000)),
        prosceniumHeight: p.prosceniumHeightM === undefined ? show.stage.prosceniumHeight : p.prosceniumHeightM === null ? null : Math.max(0, Math.round(p.prosceniumHeightM * 1000)),
        referenceLines: p.referenceLines ?? show.stage.referenceLines,
      },
      view: p.gridMm ? { ...show.view, gridMm: Math.max(10, Math.round(p.gridMm)) } : show.view,
    };
  });
}
