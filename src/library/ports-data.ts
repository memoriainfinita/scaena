// The ports an element starts with when it comes from the library. They are the usual ones of the type, not a datasheet:
// each says so in its note, and the user corrects them to the real equipment. Each profile follows one representative
// model where one was checked; models and sources in docs/research/library-ports-2026-12-22.md. No network protocol is
// guessed: a network port says Ethernet unless the equipment is itself of one protocol (a Dante interface).
// See docs/design/library-ports-2026-12-22.md.
import { nextId } from '../model/ids.ts';
import type { Port, Show } from '../model/schema.ts';

type Spec = { es: string; en: string; dir: Port['dir']; signal: Port['signal']; format: string; connector: string; channels: number };
const spec = (es: string, en: string, dir: Port['dir'], signal: Port['signal'], format: string, connector: string, channels = 1): Spec => ({ es, en, dir, signal, format, connector, channels });

// Building blocks, named by what they are on the equipment.
const ANA = 'Analogue';
const SPK = 'Speaker';
const lineIn = (connector: string, channels = 1, es = 'Entrada', en = 'Input') => spec(es, en, 'in', 'audio', ANA, connector, channels);
const lineOut = (connector: string, channels = 1, es = 'Salida', en = 'Output') => spec(es, en, 'out', 'audio', ANA, connector, channels);
const speakerIn = (connector = 'speakON') => spec('Entrada de altavoz', 'Speaker input', 'in', 'audio', SPK, connector);
const speakerLink = (connector = 'speakON') => spec('Enlace de altavoz', 'Speaker link', 'out', 'audio', SPK, connector);
const speakerOut = (connector: string, channels = 1) => spec('Salida de altavoz', 'Speaker output', 'out', 'audio', SPK, connector, channels);
const midiIn = () => spec('MIDI In', 'MIDI In', 'in', 'midi', 'MIDI', 'MIDI DIN');
const midiOut = () => spec('MIDI Out', 'MIDI Out', 'out', 'midi', 'MIDI', 'MIDI DIN');
const usb = (format: string, connector = 'USB-B', channels = 1) => spec('USB', 'USB', 'io', 'usb', format, connector, channels);
const network = (connector = 'RJ45', channels = 1) => spec('Red', 'Network', 'io', 'network', 'Ethernet', connector, channels);
const dmxIn = (connector = 'DMX 5') => spec('DMX In', 'DMX In', 'in', 'lightControl', 'DMX', connector);
const dmxThru = (connector = 'DMX 5') => spec('DMX Thru', 'DMX Thru', 'out', 'lightControl', 'DMX', connector);
const dmxOut = (channels: number, connector = 'DMX 5') => spec('Salidas DMX', 'DMX outputs', 'out', 'lightControl', 'DMX', connector, channels);
const videoIn = (format: string, connector: string, channels = 1) => spec(channels > 1 ? 'Entradas de vídeo' : 'Entrada de vídeo', channels > 1 ? 'Video inputs' : 'Video input', 'in', 'video', format, connector, channels);
const videoOut = (format: string, connector: string, channels = 1) => spec('Salida de vídeo', 'Video output', 'out', 'video', format, connector, channels);
const antennaIn = (channels = 2) => spec('Antenas', 'Antennas', 'in', 'rf', 'UHF', 'BNC', channels);
const antennaOut = () => spec('Antena', 'Antenna', 'out', 'rf', 'UHF', 'BNC');
const phones = (connector = 'Jack 6.35', channels = 2) => spec('Auriculares', 'Headphones', 'out', 'audio', ANA, connector, channels);
const intercom = (channels: number) => spec(channels > 1 ? 'Líneas de intercom' : 'Línea de intercom', channels > 1 ? 'Intercom lines' : 'Intercom line', 'io', 'audio', 'Intercom', 'XLR', channels);

/** The ports of each kind of equipment. */
const PROFILES = {
  // Desks and stageboxes: the analogue inputs and outputs of the type.
  desk32: [lineIn('XLR', 32, 'Entradas', 'Inputs'), lineOut('XLR', 16, 'Salidas', 'Outputs')],
  desk48: [lineIn('XLR', 48, 'Entradas', 'Inputs'), lineOut('XLR', 24, 'Salidas', 'Outputs')],
  desk16: [lineIn('XLR', 16, 'Entradas', 'Inputs'), lineOut('XLR', 8, 'Salidas', 'Outputs')],
  desk8: [lineIn('XLR', 8, 'Entradas', 'Inputs'), lineOut('XLR', 2, 'Salidas', 'Outputs')],
  stagebox32: [lineIn('XLR', 32, 'Entradas', 'Inputs'), lineOut('XLR', 16, 'Salidas', 'Outputs')],
  stagebox16: [lineIn('XLR', 16, 'Entradas', 'Inputs'), lineOut('XLR', 8, 'Salidas', 'Outputs')],
  stagebox48: [lineIn('XLR', 48, 'Entradas', 'Inputs'), lineOut('XLR', 24, 'Salidas', 'Outputs')],
  analogDesk: [lineIn('XLR', 10, 'Entradas de micro', 'Mic inputs'), lineIn('Jack 6.35', 4, 'Entradas de línea', 'Line inputs'), lineOut('XLR', 2, 'Salida principal', 'Main output'), lineOut('Jack 6.35', 4, 'Auxiliares', 'Aux sends'), usb('USB audio')],
  surface: [usb('USB MIDI'), midiIn(), midiOut(), network()],
  monitorController: [lineIn('Jack 6.35', 4, 'Entradas', 'Inputs'), lineOut('Jack 6.35', 4, 'Salidas a monitores', 'Monitor outputs'), usb('USB audio')],
  // Interfaces, preamps and processing.
  interface: [lineIn('XLR', 8, 'Entradas', 'Inputs'), lineOut('Jack 6.35', 8, 'Salidas', 'Outputs'), usb('USB audio', 'USB-C', 2)],
  preamp: [lineIn('XLR', 8, 'Entradas', 'Inputs'), lineOut('XLR', 8, 'Salidas', 'Outputs')],
  dynamics: [lineIn('XLR', 2, 'Entradas', 'Inputs'), lineOut('XLR', 2, 'Salidas', 'Outputs')],
  fxUnit: [lineIn('Jack 6.35', 2, 'Entradas', 'Inputs'), lineOut('Jack 6.35', 2, 'Salidas', 'Outputs'), midiIn()],
  harmoniser: [lineIn('XLR', 1, 'Entrada de micro', 'Mic input'), lineOut('XLR', 2, 'Salidas', 'Outputs')],
  speakerProcessor: [lineIn('XLR', 2, 'Entradas', 'Inputs'), lineOut('XLR', 6, 'Salidas', 'Outputs'), network()],
  matrix: [lineIn('XLR', 4, 'Entradas', 'Inputs'), lineOut('XLR', 8, 'Salidas', 'Outputs'), network()],
  powerAmp: [lineIn('XLR', 2, 'Entradas', 'Inputs'), speakerOut('speakON', 2)],
  ampRack: [lineIn('XLR', 4, 'Entradas', 'Inputs'), lineOut('XLR', 4, 'Enlaces', 'Links'), speakerOut('speakON', 4), network('etherCON')],
  recorder: [lineIn('XLR', 8, 'Entradas', 'Inputs'), lineOut('Jack 6.35', 2, 'Salida', 'Output'), usb('USB audio', 'USB-C')],
  timecode: [lineOut('XLR', 1, 'Salida LTC', 'LTC output'), midiOut(), usb('USB MIDI')],
  click: [lineOut('Jack 6.35', 2, 'Salidas', 'Outputs')],
  cueBox: [lineIn('XLR', 2, 'Entradas', 'Inputs'), phones()],
  // Direct boxes and splits.
  di: [lineIn('Jack 6.35'), lineOut('Jack 6.35', 1, 'Thru', 'Thru'), lineOut('XLR')],
  diStereo: [lineIn('Jack 6.35', 2, 'Entradas', 'Inputs'), lineOut('Jack 6.35', 2, 'Thru', 'Thru'), lineOut('XLR', 2, 'Salidas', 'Outputs')],
  reamp: [lineIn('XLR'), lineOut('Jack 6.35')],
  splitter: [lineIn('XLR', 8, 'Entradas', 'Inputs'), lineOut('XLR', 8, 'Salidas directas', 'Direct outputs'), lineOut('XLR', 8, 'Salidas aisladas', 'Isolated outputs')],
  stagePocket: [spec('Tomas', 'Sockets', 'io', 'audio', ANA, 'XLR', 12)],
  floorPocket: [spec('Tomas', 'Sockets', 'io', 'audio', ANA, 'XLR', 4)],
  wallPanel: [spec('Tomas', 'Sockets', 'io', 'audio', ANA, 'XLR', 8)],
  fanout: [spec('Multipin', 'Multipin', 'in', 'audio', ANA, 'Multipin', 12), lineOut('XLR', 12, 'Salidas', 'Outputs')],
  speakerBox: [speakerIn('speakON'), speakerOut('speakON', 2)],
  stageboxWireless: [lineIn('XLR', 8, 'Entradas', 'Inputs')],
  // Wireless and in-ears.
  wirelessReceiver: [antennaIn(), lineOut('XLR'), network()],
  wirelessRack: [antennaIn(), lineOut('XLR', 4, 'Salidas', 'Outputs'), network()],
  bodypack: [lineIn('TA4', 1, 'Entrada de micro', 'Mic input')],
  iemTransmitter: [lineIn('XLR', 2, 'Entradas', 'Inputs'), lineOut('Jack 6.35', 2, 'Loop out', 'Loop out'), antennaOut(), network()],
  iemRack: [lineIn('XLR', 8, 'Entradas', 'Inputs'), antennaOut()],
  iemReceiver: [phones('Mini-jack')],
  antenna: [spec('Antena', 'Antenna', 'io', 'rf', 'UHF', 'BNC')],
  antennaCombiner: [spec('Entradas', 'Inputs', 'in', 'rf', 'UHF', 'BNC', 4), antennaOut()],
  personalMixer: [spec('Red', 'Network', 'in', 'network', 'Ethernet', 'RJ45'), spec('Thru', 'Thru', 'out', 'network', 'Ethernet', 'RJ45'), phones(), lineOut('Jack 6.35', 2, 'Salidas de línea', 'Line outputs')],
  headphoneAmp: [lineIn('Jack 6.35', 2, 'Entradas', 'Inputs'), phones('Jack 6.35', 8)],
  // Speakers.
  passiveSpeaker: [speakerIn(), speakerLink()],
  poweredSpeaker: [lineIn('XLR', 2, 'Entradas', 'Inputs'), lineOut('XLR', 2, 'Thru', 'Thru')],
  installedSpeaker: [speakerIn('Euroblock')],
  headphones: [spec('Entrada', 'Input', 'in', 'audio', ANA, 'Jack 6.35', 2)],
  // Sources.
  instrument: [lineOut('Jack 6.35')],
  mic: [lineOut('XLR')],
  micStereo: [lineOut('XLR', 2, 'Salidas', 'Outputs')],
  micMini: [lineOut('TA4')],
  micUsb: [usb('USB audio', 'USB-C'), phones('Mini-jack')],
  keyboard: [lineOut('Jack 6.35', 2, 'Salidas L/R', 'L/R outputs'), midiIn(), midiOut(), usb('USB MIDI')],
  keyboardMono: [lineOut('Jack 6.35')],
  keyboardRig: [lineOut('Jack 6.35', 6, 'Salidas', 'Outputs'), midiIn(), midiOut()],
  organ: [spec('Salida a Leslie', 'Leslie output', 'out', 'audio', ANA, '11-pin'), lineOut('Jack 6.35', 2, 'Salidas de línea', 'Line outputs'), midiIn(), midiOut()],
  leslie: [spec('Entrada', 'Input', 'in', 'audio', ANA, '11-pin')],
  midiController: [usb('USB MIDI'), midiOut()],
  sequencer: [midiIn(), midiOut(), usb('USB MIDI')],
  synthModule: [lineOut('Jack 6.35', 2, 'Salidas L/R', 'L/R outputs'), midiIn()],
  drumModule: [lineIn('Multipin', 10, 'Disparadores', 'Triggers'), lineOut('Jack 6.35', 2, 'Salidas L/R', 'L/R outputs'), lineOut('Jack 6.35', 2, 'Salidas directas', 'Direct outputs'), midiIn(), midiOut(), usb('USB audio')],
  drumKitElectronic: [lineOut('Jack 6.35', 2, 'Salidas L/R', 'L/R outputs'), midiOut(), usb('USB audio')],
  samplePad: [lineOut('Jack 6.35', 2, 'Salidas L/R', 'L/R outputs'), lineOut('Jack 6.35', 4, 'Salidas directas', 'Direct outputs'), midiIn(), midiOut(), usb('USB audio')],
  triggerPad: [spec('Salida de disparo', 'Trigger output', 'out', 'audio', 'Trigger', 'Jack 6.35')],
  theremin: [lineOut('Jack 6.35')],
  // Amps and cabinets.
  combo: [lineIn('Jack 6.35'), speakerOut('Jack 6.35')],
  guitarHead: [lineIn('Jack 6.35'), speakerOut('Jack 6.35')],
  guitarCab: [speakerIn('Jack 6.35')],
  guitarStack: [lineIn('Jack 6.35')],
  bassCombo: [lineIn('Jack 6.35'), lineOut('XLR', 1, 'Salida DI', 'DI output'), speakerOut('speakON')],
  bassHead: [lineIn('Jack 6.35'), lineOut('XLR', 1, 'Salida DI', 'DI output'), speakerOut('speakON')],
  bassCab: [speakerIn('speakON'), speakerLink('speakON')],
  bassStack: [lineIn('Jack 6.35'), lineOut('XLR', 1, 'Salida DI', 'DI output')],
  acousticAmp: [lineIn('XLR', 2, 'Entradas', 'Inputs'), lineOut('XLR', 1, 'Salida DI', 'DI output')],
  keyboardAmp: [lineIn('Jack 6.35', 4, 'Entradas', 'Inputs'), lineOut('Jack 6.35', 2, 'Salidas de línea', 'Line outputs')],
  isoBox: [speakerIn('Jack 6.35'), lineOut('XLR', 1, 'Salida de micro', 'Mic output')],
  // Pedals.
  pedal: [lineIn('Jack 6.35'), lineOut('Jack 6.35')],
  pedalStereo: [lineIn('Jack 6.35', 2, 'Entradas', 'Inputs'), lineOut('Jack 6.35', 2, 'Salidas', 'Outputs'), midiIn(), midiOut(), usb('USB audio')],
  pedalboard: [lineIn('Jack 6.35'), lineOut('Jack 6.35')],
  pedalboardLarge: [lineIn('Jack 6.35'), lineOut('Jack 6.35', 2, 'Salidas', 'Outputs'), midiIn()],
  footController: [midiIn(), midiOut(), usb('USB MIDI', 'USB-C')],
  loopStation: [lineIn('XLR', 2, 'Entradas de micro', 'Mic inputs'), lineIn('Jack 6.35', 4, 'Entradas de línea', 'Line inputs'), lineOut('Jack 6.35', 6, 'Salidas', 'Outputs'), midiIn(), midiOut(), usb('USB audio')],
  // DJ.
  cdj: [lineOut('RCA', 2, 'Salida L/R', 'L/R output'), spec('Salida digital', 'Digital output', 'out', 'audio', 'S/PDIF', 'RCA', 2), network()],
  djMixer: [lineIn('RCA', 8, 'Entradas de línea', 'Line inputs'), lineIn('XLR', 2, 'Micros', 'Mics'), lineOut('XLR', 2, 'Master', 'Master'), lineOut('Jack 6.35', 2, 'Booth', 'Booth'), usb('USB audio')],
  djController: [lineIn('XLR', 1, 'Micro', 'Mic'), lineOut('XLR', 2, 'Master', 'Master'), lineOut('Jack 6.35', 2, 'Booth', 'Booth'), usb('USB audio', 'USB-C')],
  djBooth: [lineOut('XLR', 2, 'Master', 'Master'), lineOut('Jack 6.35', 2, 'Booth', 'Booth')],
  // Computers.
  laptop: [usb('USB data', 'USB-C', 3), videoOut('HDMI', 'HDMI'), phones('Mini-jack')],
  workstation: [usb('USB data', 'USB-C', 4), videoOut('HDMI', 'HDMI'), network(), phones('Mini-jack')],
  tablet: [usb('USB data', 'USB-C')],
  // Lighting control and fixtures.
  lightDesk: [dmxOut(4), network('RJ45', 2), usb('USB data', 'USB-A', 5)],
  lightDeskLarge: [dmxOut(6), dmxIn(), network('etherCON', 3), midiIn()],
  faderWing: [usb('USB data')],
  dmxController: [dmxOut(1, 'DMX 3')],
  dimmer: [dmxIn(), dmxThru()],
  dmxFixture: [dmxIn(), dmxThru()],
  laser: [dmxIn(), dmxThru(), spec('ILDA', 'ILDA', 'in', 'lightControl', 'ILDA', 'DB25'), network()],
  dmxSplitter: [dmxIn(), dmxThru(), dmxOut(4)],
  artnetNode: [spec('Red', 'Network', 'in', 'network', 'Ethernet', 'RJ45'), dmxOut(2)],
  // Video.
  videoMixer: [videoIn('HDMI', 'HDMI', 4), videoOut('HDMI', 'HDMI'), usb('USB video', 'USB-C'), network()],
  projector: [videoIn('HDMI', 'HDMI')],
  projectorLarge: [videoIn('SDI', 'BNC')],
  tv: [videoIn('HDMI', 'HDMI', 2)],
  monitorVideo: [videoIn('HDMI', 'HDMI'), videoIn('SDI', 'BNC')],
  ledProcessor: [videoIn('HDMI', 'HDMI'), spec('Salida a pantalla', 'Wall output', 'out', 'video', 'Ethernet', 'RJ45')],
  ledPanel: [spec('Entrada de datos', 'Data input', 'in', 'video', 'Ethernet', 'etherCON'), spec('Salida de datos', 'Data output', 'out', 'video', 'Ethernet', 'etherCON')],
  camera: [videoOut('SDI', 'BNC')],
  ptz: [videoOut('SDI', 'BNC'), spec('Control', 'Control', 'in', 'network', 'Ethernet', 'RJ45')],
  capture: [videoIn('HDMI', 'HDMI'), spec('USB', 'USB', 'out', 'usb', 'USB video', 'USB-C')],
  webcam: [spec('USB', 'USB', 'out', 'usb', 'USB video', 'USB-A')],
  actionCam: [spec('USB', 'USB', 'out', 'usb', 'USB video', 'USB-C')],
  videoTransmitter: [videoIn('HDMI', 'HDMI'), videoIn('SDI', 'BNC')],
  dish: [spec('Salida RF', 'RF output', 'out', 'rf', 'Satellite', 'F')],
  // Network.
  networkRack: [network('RJ45', 8)],
  router: [network('RJ45', 4)],
  poe: [spec('Red', 'Network', 'io', 'network', 'Ethernet PoE', 'RJ45', 8)],
  wifiAp: [spec('Red', 'Network', 'io', 'network', 'Ethernet PoE', 'RJ45')],
  hotspot: [network('RJ45', 4)],
  fibre: [network(), spec('Fibra', 'Fibre', 'io', 'network', 'Fibre', 'LC')],
  patchPanel: [network('RJ45', 24)],
  danteInterface: [lineIn('XLR', 2, 'Entradas', 'Inputs'), lineOut('XLR', 2, 'Salidas', 'Outputs'), spec('Red', 'Network', 'io', 'network', 'Dante', 'RJ45')],
  // Intercom and interpretation.
  beltpack: [intercom(1), spec('Thru', 'Thru', 'io', 'audio', 'Intercom', 'XLR'), spec('Cascos', 'Headset', 'out', 'audio', ANA, 'XLR 4')],
  intercomStation: [intercom(2), spec('Cascos', 'Headset', 'out', 'audio', ANA, 'XLR 4'), lineIn('XLR', 1, 'Entrada de programa', 'Programme input')],
  smDesk: [intercom(2), spec('Cascos', 'Headset', 'out', 'audio', ANA, 'XLR 4')],
  interpreterDesk: [lineIn('XLR', 1, 'Entrada de sala', 'Floor input'), lineOut('XLR', 2, 'Salidas de idioma', 'Language outputs')],
  interpretationReceiver: [phones('Mini-jack')],
} satisfies Record<string, Spec[]>;

type Profile = keyof typeof PROFILES;

const many = (profile: Profile, ids: string[]): Record<string, Profile> => Object.fromEntries(ids.map((id) => [id, profile]));

/** The profile of each library item that has ports. */
export const ITEM_PROFILE: Record<string, Profile> = {
  // Desks.
  'desk.digital': 'desk32',
  'desk.large-digital': 'desk48',
  'desk.compact-digital': 'desk16',
  'desk.rackmount': 'desk16',
  'desk.portable': 'desk8',
  'desk.powered': 'desk8',
  'desk.table-8': 'desk8',
  'desk.monitor': 'desk48',
  'desk.broadcast': 'desk32',
  'desk.analog': 'analogDesk',
  'desk.surface': 'surface',
  'desk.monitor-ctrl': 'monitorController',
  // Racks.
  'rack.stagebox': 'stagebox16',
  'rack.stagebox-16': 'stagebox16',
  'rack.stagebox-48': 'stagebox48',
  'rack.stagebox-fibre': 'stagebox32',
  'rack.stagebox-wireless': 'stageboxWireless',
  'rack.interface': 'interface',
  'rack.preamp': 'preamp',
  'rack.network': 'networkRack',
  ...many('dynamics', ['rack.compressor', 'rack.geq']),
  ...many('fxUnit', ['rack.fx', 'rack.fx-unit']),
  'rack.harmoniser': 'harmoniser',
  'rack.speaker-proc': 'speakerProcessor',
  'rack.matrix': 'matrix',
  'rack.power-amp': 'powerAmp',
  ...many('ampRack', ['rack.amps', 'monitor.rack-amp']),
  'rack.recorder': 'recorder',
  'rack.timecode': 'timecode',
  'rack.click': 'click',
  'rack.cue-box': 'cueBox',
  ...many('di', ['rack.di', 'rack.di-active']),
  'rack.di-stereo': 'diStereo',
  'rack.reamp': 'reamp',
  'rack.splitter': 'splitter',
  'rack.stage-pocket': 'stagePocket',
  'rack.floor-pocket': 'floorPocket',
  'rack.wall-panel': 'wallPanel',
  'rack.fanout': 'fanout',
  'rack.speaker-box': 'speakerBox',
  'rack.wireless-receiver': 'wirelessReceiver',
  'rack.wireless': 'wirelessRack',
  'rack.bodypack': 'bodypack',
  'rack.iem-tx': 'iemTransmitter',
  'rack.iem': 'iemRack',
  ...many('antenna', ['rack.antenna', 'rack.paddle']),
  'rack.antenna-combiner': 'antennaCombiner',
  'rack.personal-mixer': 'personalMixer',
  'rack.headphone-amp': 'headphoneAmp',
  'rack.dimmer': 'dimmer',
  // Speakers and monitors.
  ...many('passiveSpeaker', [
    'pa.line', 'pa.sub', 'pa.top', 'pa.front-fill', 'pa.delay', 'pa.line-ground', 'pa.cluster', 'pa.sub-dual', 'pa.sub-flown', 'pa.sub-stack', 'pa.lip-fill', 'pa.infill', 'pa.balcony', 'pa.surround', 'pa.sub-cardioid', 'pa.array-hang', 'pa.outfill', 'pa.array-hung', 'pa.mini-line',
    'monitor.wedge', 'monitor.sidefill', 'monitor.drumfill', 'monitor.coax', 'monitor.wedge-15', 'monitor.wedge-12', 'monitor.wedge-dual', 'monitor.sidefill-stack', 'monitor.drum-sub',
  ]),
  ...many('poweredSpeaker', ['pa.compact-10', 'pa.top-12', 'pa.top-15', 'pa.column', 'pa.tripod', 'pa.pole', 'pa.sub-15', 'monitor.pole', 'monitor.cube']),
  ...many('installedSpeaker', ['pa.ceiling', 'pa.wall', 'pa.horn']),
  'monitor.iem': 'iemReceiver',
  'monitor.headphones': 'headphones',
  // Microphones.
  ...many('mic', ['mic.boom-tall', 'mic.boom-short', 'mic.gooseneck', 'mic.boundary', 'mic.shotgun', 'mic.condenser', 'mic.pencil', 'mic.ribbon', 'mic.dynamic', 'mic.kick', 'mic.clip', 'mic.hanging', 'mic.desktop', 'mic.parabolic', 'mic.talkback']),
  'mic.stereo-pair': 'micStereo',
  ...many('micMini', ['mic.lavalier', 'mic.headset', 'mic.earset', 'mic.hairline', 'mic.headband', 'mic.headband-2']),
  'mic.usb': 'micUsb',
  'mic.pickup': 'instrument',
  // Instruments.
  ...many('instrument', [
    'strings.guitar-acoustic', 'strings.doublebass', 'strings.eguitar-alone', 'strings.bass-alone', 'strings.pedal-steel', 'strings.lap-steel', 'strings.guitar-dc', 'strings.guitar-tele', 'strings.guitar-lp', 'strings.guitar-archtop', 'strings.guitar-semi', 'strings.guitar-v', 'strings.guitar-double',
    'strings.bass-p', 'strings.bass-j', 'strings.bass-5', 'strings.bass-headless', 'strings.bass-eub', 'strings.bass-vi', 'strings.bass-fretless', 'strings.stick', 'strings.electric-violin',
  ]),
  ...many('keyboard', ['keys.keyboard', 'keys.synth', 'keys.stage-piano', 'keys.organ', 'keys.epiano', 'synth.vocoder', 'synth.groovebox', 'synth.drum-machine', 'synth.desktop']),
  ...many('keyboardMono', ['keys.rhodes', 'keys.clavinet']),
  'keys.rig-3': 'keyboardRig',
  'keys.hammond': 'organ',
  'amp.leslie': 'leslie',
  ...many('midiController', ['keys.midi', 'control.pad']),
  'synth.sequencer': 'sequencer',
  'synth.modular': 'synthModule',
  'synth.theremin': 'theremin',
  'kit.module': 'drumModule',
  'kit.drums-electronic': 'drumKitElectronic',
  ...many('samplePad', ['perc.sampler', 'perc.octapad']),
  'perc.pad': 'triggerPad',
  // Amps.
  ...many('combo', ['amp.guitar', 'amp.practice', 'amp.vintage']),
  'amp.head': 'guitarHead',
  ...many('guitarCab', ['amp.stack', 'amp.cab-1x12', 'amp.cab-2x12']),
  'amp.stack-2': 'guitarStack',
  'amp.bass': 'bassCombo',
  'amp.bass-head': 'bassHead',
  ...many('bassCab', ['amp.bass-cab', 'amp.cab-4x10', 'amp.cab-2x10', 'amp.cab-1x15']),
  'amp.bass-stack': 'bassStack',
  'amp.acoustic': 'acousticAmp',
  'amp.keyboard': 'keyboardAmp',
  'amp.iso-box': 'isoBox',
  // Pedals.
  ...many('pedal', ['pedal.drive', 'pedal.wah', 'pedal.volume', 'pedal.tuner']),
  ...many('pedalStereo', ['pedal.multi', 'pedal.looper']),
  'guitar.pedalboard': 'pedalboard',
  'pedal.board-large': 'pedalboardLarge',
  'pedal.switch': 'footController',
  ...many('loopStation', ['pedal.loop-station', 'control.looper']),
  // DJ.
  'dj.cdj': 'cdj',
  'dj.mixer': 'djMixer',
  'dj.controller': 'djController',
  ...many('djBooth', ['dj.booth', 'dj.turntables']),
  // Computers and control.
  ...many('laptop', ['control.laptop', 'control.laptop-stand', 'control.slides']),
  ...many('workstation', ['control.server', 'video.stream-pc']),
  ...many('tablet', ['control.tablet', 'control.phone']),
  'control.lightdesk': 'lightDesk',
  'control.lx-large': 'lightDeskLarge',
  'control.lx-wing': 'faderWing',
  'control.dmx': 'dmxController',
  'control.dimmer-pack': 'dimmer',
  'control.videomixer': 'videoMixer',
  'comms.beltpack': 'beltpack',
  'comms.station': 'intercomStation',
  'control.sm-desk': 'smDesk',
  // Lights and effects.
  ...many('dmxFixture', [
    'light.led-par', 'light.moving-spot', 'light.moving-wash', 'light.beam', 'light.led-bar', 'light.led-profile', 'light.led-mover', 'light.uplighter', 'light.led-panel', 'light.led-fresnel', 'light.uv', 'light.gobo', 'light.mover-hybrid', 'light.pixel-tube',
    'light.matrix', 'light.led-zoom', 'light.hmi', 'light.cyc-led', 'light.flood-ip', 'light.uplight-battery', 'light.searchlight', 'light.led-par-mini',
    'effect.haze', 'effect.smoke', 'effect.strobe', 'effect.co2', 'effect.smoke-2', 'effect.bubble', 'effect.confetti', 'effect.snow', 'effect.flame', 'effect.fan', 'effect.coldspark', 'effect.lowfog', 'effect.streamer', 'effect.dry-ice', 'effect.foam', 'effect.rain', 'effect.vortex',
  ]),
  'effect.laser': 'laser',
  ...many('ledPanel', ['light.led-screen', 'video.led-wall', 'video.led-curve']),
  // Video.
  ...many('projector', ['video.projector', 'video.proj-ceiling', 'video.proj-stand', 'video.proj-short']),
  'video.proj-large': 'projectorLarge',
  'video.tv': 'tv',
  ...many('monitorVideo', ['video.teleprompter', 'video.confidence', 'video.cart', 'conf.captions']),
  'video.led-proc': 'ledProcessor',
  ...many('camera', ['video.camera', 'video.steadicam']),
  'video.ptz': 'ptz',
  'video.capture': 'capture',
  'video.webcam': 'webcam',
  'video.action': 'actionCam',
  'video.wireless': 'videoTransmitter',
  'video.dish': 'dish',
  // Network.
  'net.router': 'router',
  'net.poe': 'poe',
  'net.wifi-ap': 'wifiAp',
  'net.artnet': 'artnetNode',
  'net.hotspot': 'hotspot',
  'net.fibre': 'fibre',
  'net.patch': 'patchPanel',
  'net.dante': 'danteInterface',
  'net.dmx-splitter': 'dmxSplitter',
  // Interpretation.
  'conf.booth': 'interpreterDesk',
  'conf.receiver': 'interpretationReceiver',
};

/** Categories whose items have no ports, and why: none of them carries a signal of the rider. */
export const CATEGORIES_WITHOUT_PORTS: Record<string, string> = {
  person: 'drawings of people; their instrument, mic or amp has the ports',
  vocals: 'drawings of singers; their mic has the ports',
  winds: 'acoustic instruments, miked',
  furniture: 'furniture and stands',
  scenery: 'scenery; practicals go on a dimmer circuit',
  room: 'parts of the room',
  site: 'parts of the site; the interpretation items have their own entries',
  safety: 'safety equipment',
  production: 'production furniture and supplies',
  rigging: 'rigging; hoist control is power and motor control, outside the signals of the rider',
  machinery: 'stage machinery; outside the signals of the rider',
  power: 'power distribution has its own report',
};

/** Items of the other categories that have no ports, and why. */
export const ITEMS_WITHOUT_PORTS: Record<string, string> = {
  ...Object.fromEntries(
    [
      'strings.violin', 'strings.cello', 'strings.harp', 'strings.banjo-alone', 'strings.mandolin-alone', 'strings.ukulele-alone', 'strings.sitar', 'strings.oud', 'strings.koto', 'strings.erhu', 'strings.kora', 'strings.charango', 'strings.lute', 'strings.zither', 'strings.hurdy',
      'strings.cavaquinho', 'strings.guitar-classical', 'strings.guitar-12', 'strings.guitar-reso', 'strings.guitar-flamenco', 'strings.bass-acoustic', 'strings.bass-uke', 'strings.tanpura', 'strings.saz', 'strings.nyckelharpa', 'strings.arpa-llanera', 'strings.sarod', 'strings.veena',
      'strings.santoor', 'strings.shamisen', 'strings.pipa', 'strings.guzheng', 'strings.cimbalom', 'strings.bouzouki', 'strings.balalaika', 'strings.bandurria', 'strings.cuatro', 'strings.tiple', 'strings.vihuela', 'strings.guitarron', 'strings.bajo-sexto', 'strings.tres',
      'strings.mandola', 'strings.kantele', 'strings.ngoni', 'strings.rebab',
      'keys.piano', 'keys.accordion-alone', 'keys.upright', 'keys.baby-grand', 'keys.grand-bench', 'keys.harpsichord', 'keys.organ-console', 'keys.celesta', 'keys.harmonium', 'keys.harmonium-2', 'keys.toy', 'keys.bandoneon',
    ].map((id) => [id, 'acoustic instrument, miked']),
  ),
  ...Object.fromEntries(
    [
      'kit.drums5', 'kit.drums-small', 'perc.congas', 'perc.cajon', 'perc.table', 'kit.throne', 'kit.cymbal-stand', 'perc.steelpan', 'perc.gong', 'kit.kick', 'kit.snare', 'kit.tom', 'kit.floor-tom', 'kit.hihat', 'perc.djembe', 'perc.bongos', 'perc.tambourine', 'perc.cowbell',
      'perc.glockenspiel', 'perc.triangle', 'perc.handpan', 'kit.big', 'kit.cocktail', 'kit.perc-rack', 'kit.minimal', 'perc.concert-bass', 'perc.tabla', 'kit.pedal', 'kit.rug', 'perc.doumbek', 'perc.tubular', 'perc.xylophone', 'perc.maracas', 'perc.chimes', 'perc.woodblock',
      'perc.kalimba', 'perc.guiro', 'perc.agogo', 'perc.bendir', 'perc.darbuka', 'perc.dhol', 'perc.mridangam', 'perc.pandeiro', 'perc.berimbau', 'perc.shekere', 'perc.talking', 'perc.udu', 'perc.cajon-alone', 'perc.cuica', 'perc.daf', 'gamelan.gong', 'gamelan.saron',
      'gamelan.bonang', 'gamelan.kenong', 'gamelan.angklung', 'gamelan.bowl', 'gamelan.temple', 'gamelan.dungchen', 'gamelan.saron-2', 'gamelan.kenong-2', 'gamelan.kulintang', 'gamelan.temple-2', 'gamelan.dungchen-2', 'gamelan.dungchen-2-2', 'perc.timbales', 'perc.surdo',
      'perc.taiko', 'perc.timpani', 'perc.marimba', 'perc.vibraphone', 'perc.bodhran', 'perc.castanets', 'perc.cabasa', 'perc.vibraslap', 'perc.rainstick', 'perc.bombo-leguero', 'perc.balafon', 'perc.ratchet', 'perc.crash',
    ].map((id) => [id, 'acoustic drums and percussion, or their hardware']),
  ),
  'guitar.electric': 'drawing of a player; the guitar and the amp have the ports',
  'guitar.bass': 'drawing of a player; the bass and the amp have the ports',
  'guitar.case': 'case',
  'guitar.case-bass': 'case',
  'guitar.gigbag': 'case',
  'dj.crate': 'record crate',
  'mic.wireless-handheld': 'radio link to its receiver, no cable',
  'rack.rack': 'the rack itself; what is mounted in it has the ports',
  'rack.snake-reel': 'a cable: draw it as a connection',
  'rack.power-conditioner': 'power, in the power report',
  ...Object.fromEntries(
    ['light.ellipsoidal', 'light.fresnel', 'light.pc', 'light.par', 'light.scoop', 'light.strip', 'light.cyc', 'light.blinder', 'light.par64', 'light.pinspot', 'light.ground-row', 'light.tbar', 'light.footlight'].map((id) => [id, 'conventional fixture: circuit and dimmer, already in the model']),
  ),
  'light.followspot': 'run by its operator, not by data',
  'light.ring-tripod': 'local control only',
  'light.work': 'work light, on a switch',
  'light.tree': 'a stand; the fixtures on it are placed apart',
  'effect.mirror-ball': 'motor on a switch',
  'effect.pyro': 'its own firing system, kept apart from DMX',
  'effect.fireworks': 'its own firing system, kept apart from DMX',
  'effect.flash-pot': 'its own firing system, kept apart from DMX',
  'effect.balloon-drop': 'mechanical release',
  'effect.air-dancer': 'a blower on a switch',
  'comms.cue-light': 'each cue light system uses its own connector',
  'video.screen': 'a projection surface',
  'video.rear': 'a projection surface',
  'video.fastfold': 'a projection surface',
  'video.tripod-screen': 'a projection surface',
  'video.roller': 'a projection surface',
  'video.gauze': 'a projection surface',
  'video.mapping': 'a projected surface; the projector is placed apart',
  'video.tripod-camera': 'a support',
  'video.tripod-wheels': 'a support',
  'video.tripod-mini': 'a support',
  'video.tripod-phone': 'a support',
  'video.tripod-flex': 'a support',
  'video.monopod': 'a support',
  'video.copy-stand': 'a support',
  'video.selfie-stick': 'a support',
  'video.jib': 'a support; the camera on it is placed apart',
  'video.slider': 'a support',
  'video.dolly': 'a support',
  'video.drone': 'radio link to its controller, no cable',
  'video.tally': 'each tally system uses its own connector',
  'net.cable-drum': 'a cable: draw it as a connection',
};

const WORDS = {
  es: { note: 'Valor típico del tipo; ajústalo al equipo real' },
  en: { note: 'Typical value for the type; adjust it to the real equipment' },
} as const;

/** The ids that have ports from the library, for the tests. */
export const LIBRARY_PORT_IDS = (): string[] => Object.keys(ITEM_PROFILE);

export const hasLibraryPorts = (itemId: string): boolean => itemId in ITEM_PROFILE;

/** The ports the library gives an item, ready to add (without an id); empty when it has none. */
export function libraryPorts(itemId: string, lang: Show['lang']): Omit<Port, 'id'>[] {
  const profile = ITEM_PROFILE[itemId];
  if (!profile) return [];
  const note = WORDS[lang].note;
  return PROFILES[profile].map((x) => ({ name: x[lang], dir: x.dir, signal: x.signal, format: x.format, connector: x.connector, channels: x.channels, note }));
}

/** Gives an element the ports of its library item; nothing changes when it already has ports or the item has none. */
export function fillPortsFromLibrary(show: Show, elementId: string): Show {
  const el = show.elements[elementId];
  if (!el || el.ports.length > 0) return show;
  let s = show;
  const ports: Port[] = [];
  for (const p of libraryPorts(el.type.id, show.lang)) {
    const [id, next] = nextId(s, 'pt');
    s = next;
    ports.push({ ...p, id });
  }
  if (ports.length === 0) return show;
  return { ...s, elements: { ...s.elements, [elementId]: { ...s.elements[elementId]!, ports } } };
}
