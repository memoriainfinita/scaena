import { describe, expect, test } from 'vitest';
import { addConnection, updateConnection } from '../model/connections.ts';
import { addDesk, sendToDesk } from '../model/desks.ts';
import { addChannel } from '../model/audio.ts';
import { newShow } from '../model/new.ts';
import { addElement, updateElement } from '../model/ops.ts';
import type { Port, Show } from '../model/schema.ts';
import { RULES } from './rules.ts';

const port = (id: string, over: Partial<Port> = {}): Port => ({ id, name: id, dir: 'out', signal: 'audio', format: '', connector: '', channels: 2, note: '', ...over });

/** A pedalboard with an output port and a desk with an input port, joined by one cable. */
function linked(): { show: Show; pedal: string; desk: string; cable: string } {
  let show = newShow('Puertos');
  let a, b;
  [show, a] = addElement(show, { type: { id: 'x.pedal', version: 1 }, x: 0, y: 0, layerId: 'l-audio' });
  [show, b] = addElement(show, { type: { id: 'x.desk', version: 1 }, x: 1000, y: 0, layerId: 'l-audio' });
  show = updateElement(show, a.id, { ports: [port('out1', { channels: 2 }), port('out2', { channels: 2 })] });
  show = updateElement(show, b.id, { ports: [port('in1', { dir: 'in', channels: 8 })] });
  let c;
  [show, c] = addConnection(show, a.id, b.id, 'audio');
  show = updateConnection(show, c!.id, { fromPortId: 'out1', toPortId: 'in1', channels: 2, stereo: true });
  return { show, pedal: a.id, desk: b.id, cable: c!.id };
}

describe('port rules', () => {
  test('a well-formed link says nothing', () => {
    const { show } = linked();
    for (const r of ['portChannels', 'portShared', 'portSignal', 'portDirection', 'stereoChannelsOdd'] as const) expect(RULES[r](show)).toEqual([]);
  });

  test('more channels than the port has', () => {
    const { show, cable } = linked();
    const issues = RULES.portChannels(updateConnection(show, cable, { channels: 4 }));
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ vars: { port: 'out1', channels: 4, max: 2 } });
  });

  test('a port whose cables carry more channels than it has', () => {
    const { show, pedal, desk } = linked();
    const [next, other] = addConnection(show, pedal, desk, 'usb');
    expect(other).not.toBeNull();
    const shared = updateConnection(next, other!.id, { fromPortId: 'out1' });
    const issues = RULES.portShared(shared);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ vars: { port: 'out1', n: 2, used: 3, max: 2 } });
  });

  test('a group of sockets shared by cables that fit says nothing', () => {
    const { show, pedal, desk } = linked();
    const [next, other] = addConnection(show, pedal, desk, 'audio');
    const both = updateConnection(next, other!.id, { fromPortId: 'out2', toPortId: 'in1', channels: 2 });
    expect(RULES.portShared(both)).toEqual([]);
    expect(RULES.portShared(updateConnection(both, other!.id, { channels: 7 }))).toHaveLength(1);
  });

  test('a cable joining two different connectors is a tip, and the same connector fills the cable', () => {
    const { show, pedal, desk, cable } = linked();
    const xlr = updateElement(show, pedal, { ports: [port('out1', { connector: 'XLR' }), port('out2')] });
    expect(RULES.portConnector(updateElement(xlr, desk, { ports: [port('in1', { dir: 'in', channels: 8, connector: 'xlr' })] }))).toEqual([]);
    const speaker = updateElement(xlr, desk, { ports: [port('in1', { dir: 'in', channels: 8, connector: 'speakON' })] });
    const tips = RULES.portConnector(speaker);
    expect(tips).toHaveLength(1);
    expect(tips[0]).toMatchObject({ vars: { connector: 'XLR', otherConnector: 'speakON' } });
    expect(RULES.portConnector(xlr)).toEqual([]);
    const same = updateElement(xlr, desk, { ports: [port('in1', { dir: 'in', channels: 8, connector: 'XLR' })] });
    const unset = updateConnection(same, cable, { connector: 'Jack', toPortId: null });
    expect(updateConnection(unset, cable, { toPortId: 'in1' }).connections[cable]!.connector).toBe('XLR');
    expect(updateConnection(unset, cable, { toPortId: 'in1', connector: 'Cat6' }).connections[cable]!.connector).toBe('Cat6');
  });

  test('two connectors that one ordinary cable joins are no tip', () => {
    const { show, pedal, desk } = linked();
    const tips = (a: string, b: string) => RULES.portConnector(updateElement(updateElement(show, pedal, { ports: [port('out1', { connector: a }), port('out2')] }), desk, { ports: [port('in1', { dir: 'in', channels: 8, connector: b })] })).length;
    expect([tips('USB-C', 'USB-B'), tips('USB-A', 'USB-C'), tips('RJ45', 'etherCON')]).toEqual([0, 0, 0]);
    expect([tips('USB-C', 'HDMI'), tips('RJ45', 'LC'), tips('DMX 3', 'DMX 5'), tips('XLR', 'speakON')]).toEqual([1, 1, 1, 1]);
  });

  test('a port that does not carry the signal, or points the wrong way', () => {
    const { show, pedal, desk, cable } = linked();
    expect(RULES.portSignal(updateConnection(show, cable, { signal: 'video' }))).toHaveLength(2);
    const wrongWay = updateElement(show, desk, { ports: [port('in1', { dir: 'out', channels: 8 })] });
    expect(RULES.portDirection(wrongWay).map((i) => i.ref.id)).toEqual([desk]);
    const reversed = updateElement(show, pedal, { ports: [port('out1', { dir: 'in' }), port('out2')] });
    expect(RULES.portDirection(reversed).map((i) => i.ref.id)).toEqual([pedal]);
  });

  test('a stereo link needs an even number of channels', () => {
    const { show, cable } = linked();
    expect(RULES.stereoChannelsOdd(updateConnection(show, cable, { channels: 3 }))).toHaveLength(1);
  });

  test('two sources on the same number of a desk', () => {
    let show = newShow('Mesas');
    let a, b, mon;
    [show, a] = addChannel(show, { shortName: 'A' });
    [show, b] = addChannel(show, { shortName: 'B' });
    expect(RULES.deskNumberRepeated(show)).toEqual([]);
    [show, mon] = addDesk(show);
    show = sendToDesk(show, a.id, mon.id, 4);
    show = sendToDesk(show, b.id, mon.id, 4);
    const issues = RULES.deskNumberRepeated(show);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ severity: 'error', vars: { n: 4 } });
  });
});
