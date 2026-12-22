# Library ports: reference models (2026-12-22)

The port profiles of `src/library/ports-data.ts`, design in `docs/design/library-ports-2026-12-22.md`, approved with the user on 2026-12-22. Each profile follows the rear panel of one representative model, read from the page named in its row; the profile keeps what the type has in common and drops what is particular to the model (a second mic input, a word clock). Where no model was checked, the row says "type estimate, no reference model". The ports carry the note "Typical value for the type; adjust it to the real equipment" in the app.

The pages were read through web search on 2026-12-22. A row whose sources disagree says so and takes the one named.

## Keyboards, synths and drums

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| keyboard | Nord Stage 4 | 4 × 1/4" unbalanced outputs, MIDI In and Out (DIN), USB-B | nordkeyboards.com/products/nord-stage-4/specifications; Thomann |
| drumModule | Roland TD-27 | Master out L/R 1/4", 2 direct outs, DB-25 trigger input plus 4 trigger jacks, MIDI In and Out/Thru, USB-B | roland.com/us/products/td-27 |
| samplePad | Roland SPD-SX PRO | Master L/R and 4 direct outs, MIDI In and Out, USB to computer and USB memory | static.roland.com, SPD-SX PRO reference manual, rear panel |
| keyboardMono, keyboardRig, organ, leslie, synthModule, sequencer, midiController, drumKitElectronic, triggerPad, theremin | type estimate, no reference model | | |

## Pedals and loopers

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| pedalStereo | Line 6 HX Stomp | 2 × 1/4" inputs, stereo outputs, MIDI In and Out/Thru, USB | fullcompass.com, HXStompQuickStartGuide.pdf |
| loopStation | Boss RC-505mkII | 2 XLR mic inputs with phantom, 4 × 1/4" line/instrument inputs, 6 × 1/4" outputs (Main, Sub 1, Sub 2), phones TRS, MIDI In and Out (DIN), USB-B | boss.info/US/products/rc-505mk2 |
| footController | Morningstar MC6 Pro | MIDI In and Out (DIN), TRS 3.5 mm MIDI In and Out, USB-C device and host | help.morningstar.io |
| pedal, pedalboard, pedalboardLarge | type estimate, no reference model | | |

## DJ

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| cdj | Pioneer DJ CDJ-3000 | 1 RCA analogue output, 1 coaxial S/PDIF output, LAN 1000Base-T (Pro DJ Link) | pioneerdj.com, CDJ-3000 specifications |
| djMixer | Pioneer DJ DJM-900NXS2 | 4 line RCA, 4 phono RCA, 4 coaxial digital, 2 mic (XLR/TRS combo and TRS), master XLR and RCA, booth TRS | pioneerdj.com, DJM-900NXS2 specifications |
| djController | Pioneer DJ DDJ-FLX10 | Master XLR and RCA, booth TRS, mic 1 combo, mic 2 TRS, 2 USB-C | pioneerdj.com specifications; VirtualDJ manual |
| djBooth | type estimate, no reference model | | |

## Amps and cabinets

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| bassHead | Ampeg SVT-CL | 1 speakON and 2 × 1/4" speaker outputs, XLR DI output | ampeg.com/products/classic/svtcl; owner's manual |
| bassCab | Ampeg SVT-810E | 1/4" upper input, 1/4" and speakON lower input and output in parallel | Ampeg SVT-810E owner's manual |
| combo | Fender Hot Rod Deluxe IV | 2 × 1/4" inputs, speaker jack and extension speaker jack | fender.com, 2231200000; Thomann |
| guitarCab | Marshall 1960AX | one 1/4" input, 16 Ω | marshall.com support page (the 1960A was not found; the 1960AX is the same cabinet with a different baffle) |
| guitarHead, guitarStack, bassCombo, bassStack, acousticAmp, keyboardAmp, isoBox | type estimate, no reference model | | |

## Wireless and in-ear monitoring

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| wirelessRack | Shure ULXD4Q | 4 XLR outputs (mic/line), BNC antenna A and B, BNC cascade, dual Ethernet | shure.com, ULXD4Q |
| bodypack | Shure ULXD1 | TA4M input | fullcompass.com; Shure ULXD1 user guide |
| iemTransmitter | Sennheiser SR IEM G4 | 2 combo XLR/jack inputs L/R, 2 × 1/4" loop outputs, BNC RF output, RJ45 LAN | docs.cloud.sennheiser.com, ew IEM G4 SR, connections on the back |
| iemReceiver | Sennheiser EK IEM G4 | 3.5 mm stereo jack | Thomann; Adorama (the user guide says 6.3 mm in one place; the shop pages and the photos show 3.5 mm, taken) |
| antennaCombiner | Sennheiser AC 3 | 4:1 transmitter combiner, ships with 4 BNC cables | Adorama (connector table not found) |
| wirelessReceiver, iemRack, antenna, stageboxWireless | type estimate, no reference model | | |

## Direct boxes and processing

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| di | Radial JDI | 1/4" input, 1/4" thru, XLR output | radialeng.com, JDI manual |
| reamp | Radial ProRMP | XLR input, 1/4" output | radialeng.com/product/prormp/specifications |
| dynamics | dbx 166xs | 2 XLR and TRS inputs, 2 XLR and TRS outputs | manualslib; B&H |
| speakerProcessor | dbx DriveRack PA2 | 2 XLR line inputs and an XLR RTA mic input, 6 XLR outputs, Ethernet, USB | B&H and other shops |
| diStereo, splitter, fxUnit, harmoniser, matrix, recorder, timecode, click, cueBox, headphoneAmp, preamp, interface, monitorController | type estimate, no reference model | | |

## Power amps and speakers

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| powerAmp | Crown XLS 2502 | XLR, RCA and 1/4" inputs; 2 speakON and binding posts | shop pages (not confirmed on crownaudio.com) |
| ampRack | d&b D80 | 4 analogue XLR inputs (2 also AES), XLR link outputs, 4 NL4 and 1 NL8 outputs, 2 etherCON | dbaudio.com/global/en/products/amplifiers/d80 |
| poweredSpeaker | QSC K12.2 | 2 combo XLR/1/4" inputs, 3.5 mm stereo input, 2 XLR thru, 1 mix output | QSC K.2 spec sheet; Crutchfield |
| passiveSpeaker | d&b M4 wedge; d&b V8 line array | M4: a pair of EP5 (NL4 as option, Z0800.001), input and link. V8: NLT4 female and male, input and link | d&b M4 manual 2.4; d&b V8 manual |
| installedSpeaker, headphones | type estimate, no reference model | | |

## Lighting control, fixtures and effects

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| lightDesk | ETC Ion Xe | 4 DMX 5-pin, 2 Gigabit RJ45, USB | etcconnect.com, Ion Xe technical specifications |
| lightDeskLarge | grandMA3 full-size | 6 DMX outputs 5-pin female, 1 DMX input male, 3 etherCON, MIDI In | help.malighting.com, key consoles technical data |
| dmxFixture | ETC ColorSource PAR | DMX in and thru 5-pin (or RJ45), powerCON in and thru | etcconnect.com, ColorSource PAR technical specifications and installation guide |
| dmxFixture (effects) | Antari HZ-500 | DMX 5-pin | antari.com/products/hz-500; user manual (Look Unique 2.1 sources disagreed and were not used) |
| dmxSplitter | Chauvet DJ Data Stream 4 | 5-pin and 3-pin input, 4 isolated outputs (3-pin and 5-pin), thru | B&H |
| laser | type estimate: Kvant Clubmax is controlled through FB4 boxes (DMX, Art-Net, ILDA); its rear panel was not found | | |
| faderWing, dmxController, dimmer, artnetNode | type estimate, no reference model (Martin MAC Aura XB was searched for the moving fixtures and not found) | | |

## Video

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| videoMixer | Blackmagic ATEM Mini Pro | 4 HDMI inputs, 1 HDMI output, USB-C (webcam), RJ45 Ethernet | B&H |
| videoTransmitter | Hollyland Mars 4K transmitter | HDMI input and 3G-SDI (BNC) input | B&H; Best Buy |
| ledPanel, ledProcessor, projector, projectorLarge, tv, monitorVideo, camera, ptz, capture, webcam, actionCam, dish | type estimate, no reference model (ROE BP2V2 was searched for the LED panel and not found) | | |

## Computers

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| workstation | Apple Mac Studio (M4 Max) | 4 Thunderbolt 5, 2 USB-A, HDMI 2.1, 10Gb Ethernet RJ45, 3.5 mm jack | apple.com, Mac Studio technical specifications |
| laptop | Apple MacBook Pro (M5) | 3 Thunderbolt 5, HDMI, 3.5 mm jack | apple.com/macbook-pro/specs (the M4 page was not confirmed) |
| tablet | type estimate, no reference model | | |

## Network

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| danteInterface | Audinate AVIO analogue | XLR and RJ45 with PoE | getdante.com datasheet; Rentex PDF |
| hotspot | Teltonika RUT950 | 4 × 10/100 Ethernet: 1 WAN and 3 LAN | Teltonika datasheet |
| networkRack, router, poe, wifiAp, fibre, patchPanel | type estimate, no reference model | | |

## Mixers, control surfaces and intercom

| Profile | Reference model | Ports on the model | Source |
|---|---|---|---|
| personalMixer | Behringer P16-M | 2 RJ45 Ultranet in and thru, phones TRS, 2 × 1/4" line outputs | Behringer P16-M specifications |
| surface | Behringer X-Touch | USB-B, 2 USB-A, MIDI In and Out (DIN), RJ45 Ethernet | Thomann; Sound On Sound review |
| analogDesk | Yamaha MG16XU | 10 mic inputs (8 combo and 2 XLR), stereo out XLR and phone, 4 aux TRS | Yamaha MG16X spec sheet |
| beltpack | Clear-Com RS-703 | 2 XLR-3 line (male and female), XLR-4M headset | clearcom.com, RS-703 |
| intercomStation | Clear-Com MS-702 | 6 XLR-3M intercom (3 per channel), front XLR-4M headset | Clear-Com MS-702 datasheet |
| smDesk, interpreterDesk, interpretationReceiver | type estimate, no reference model | | |

## Stage boxes and wiring

stagePocket, floorPocket, wallPanel, fanout and speakerBox: type estimate, no reference model.

## Desks and stageboxes

The desk and stagebox profiles are the ones of 0.2.0 (analogue inputs and outputs of the type, no network format guessed), now with XLR as their connector.

## Microphones and instruments

An electric instrument gives a 1/4" jack; a wired microphone an XLR; a miniature microphone (lavalier, headset, earset, hairline, headband) a TA4 to its bodypack, as on the Shure ULXD1 above; a USB microphone USB-C and a 3.5 mm headphone output. These are the connectors of the type and need no single model.
