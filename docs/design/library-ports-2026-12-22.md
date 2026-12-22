# Ports for the rest of the library (2026-12-22)

Design approved by the user on 2026-12-22, with decisions A and B as recommended.

## State before

- 28 of 843 library items bring ports when placed (`src/library/ports-data.ts`): 7 digital desks, 4 wired stageboxes, interface, preamp, network rack, router, PoE switch, Wi-Fi AP, Art-Net node, 5 projectors, TV, LED processor, camera, PTZ, capture card.
- `Port`: name, direction, signal, signal format, channels, note. No physical connector.
- `SignalType`: `audio`, `video`, `lightControl`, `network`, `usb`. No MIDI, no antenna coax.
- `portShared` warns when two connections use one port, although a port stands for a group of sockets ("Inputs 32", "Network 8"): two mics into one desk already raise it.
- A laptop also has `computer.outputs`, which a connection cannot name.

## Model (format 4)

- `Port.connector`: text up to 40 characters, default empty, with suggestions: XLR, Jack 6.35, Mini-jack, RCA, speakON, TA4, MIDI DIN, USB-B, USB-C, RJ45, etherCON, BNC, HDMI, SDI, DMX 5, DMX 3, Multipin.
- `SignalType` gains `midi` and `rf`.
- `FORMAT_VERSION` 4, identity migration from 3: a 0.3.0 scaena refuses the file as newer.

## Rules

- `portShared` counts channels: it warns when the connections of a port carry more channels than it has. A one-channel port with two cables still warns.
- New suggestion `portConnector`: the two ends of a cable declare different connectors.
- Joining two ports that declare the same connector fills the cable's connector.

## Library data

- Profiles by kind of equipment, and a table from item id to profile.
- Each profile follows one real representative model, with its datasheet in `docs/research/library-ports-2026-12-22.md`. Every port says it is a typical value of the type.
- A test makes every item of the included categories have a profile or sit in a "no ports" list with its reason.

### With ports (decision A)

- Pedals and pedalboards.
- Amps: combos (input, speaker out), heads (speaker out to the cab), cabs (speaker in).
- Electronic keyboards and synths: L/R out, MIDI, USB.
- Electronic drums, pads, sampler.
- DJ.
- Electric instruments, and those the library takes by DI: one jack out.
- Wired mics: one XLR out. Lavalier and headset: TA4 out to the bodypack.
- The rest of desks and racks: DI, wireless, in-ear, effects, amps, wall and floor boxes, antennas.
- PA and monitors: touring ones passive with speakON; portable, column and tripod ones powered with XLR in and link.
- PC, server, tablet, phone: USB, HDMI, audio out, network.
- Light desks, dimmers, LED and moving fixtures, DMX effects: DMX in and through.
- Electronic video, intercom, remaining network gear, interpretation receiver.

### Without ports, with the reason in the list

- People and voices: drawings of people.
- Acoustic instruments without a pickup: they are miked.
- Conventional fixtures: circuit and dimmer, already in the model.
- Power: its own report.
- Furniture, scenery, room, site, safety, production, rigging.

## Interface

- Connector field in the Ports panel and in Equipment.
- "Fill from the library" also shows on placed elements of items that now have a profile. Existing shows do not change by themselves.

## Order

1. Format 4: `connector`, `midi`, `rf`, migration and tests.
2. Rules and connector fill.
3. Profiles, research document, completeness test.
4. Interface.
5. Unit and e2e tests, guide in both languages, CHANGELOG, README.
