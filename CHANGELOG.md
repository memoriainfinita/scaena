# Changelog

## Unreleased

### Fixed

- Pressing Escape or Delete while dragging an aim point left the undo step open: everything done afterwards was undone at once.
- Leaving the tab while a save was being written could make the show report a change in another tab and stop saving until a reload.
- The error screen says whether the show is really saved in this browser, and leads to the start screen when the same show fails again after a reload.
- A `.scaena` file carries the images its saved revisions use, not only those of the current version, and a show with some 500 revisions opens again.
- The optic of an instrument is read as an angle only with its degree sign or when it is just the number: “150mm”, “750 W” and “6x9” no longer draw a beam. Beams close to 180° no longer run off the plot.
- No connector tip between two USB connectors, or between RJ45 and etherCON: an ordinary cable joins them.
- What changed in a revision is no longer cut at 300 characters: it goes on in another line.

### Changed

- The export menu says that the `.scaena` file includes every saved revision.
- The instruments table no longer sorts the whole catalogue again for each row.

## 0.4.1 (2026-12-23)

### Changed

- The examples bring the library's ports on their equipment, as when it is placed by hand; only the full showcase had them, and only on its desks and stagebox.

### Fixed

- A port in the inspector takes three rows (name, channels and remove; direction and signal; format and connector): with the connector field its seven controls on one line were squeezed until none could be read.

## 0.4.0 (2026-12-22)

The file format is now version 4; files of versions 1 to 3 open and are migrated. A file saved now does not open in 0.3.0, which says it comes from a newer scaena.

### Added

- **Ports for the whole library:** every item that carries a signal brings the usual ports of its type when placed: electric instruments and wired microphones, keyboards and synths, drum modules and pads, pedals and loopers, amps and cabinets, DJ gear, speakers and wedges, rack devices (DI, splitters, wireless, in-ear, processing, amps), computers, lighting desks and DMX fixtures and effects, video, network and intercom. Each profile follows one representative model where one was checked; models and sources in `docs/research/library-ports-2026-12-22.md`. Items without ports have a reason written down (acoustic instruments, conventional fixtures, furniture…), and a test keeps the library complete.
- **Connector of a port:** XLR, jack, speakON, RJ45, DMX 5, HDMI and others, with suggestions; the port selectors of a cable show it, and a cable whose ports say the same connector takes it.
- **MIDI and RF signals**, with their own line style, connectors and place in the Cables report.
- **New tip:** a cable that joins two different connectors (an adapter is missing, or an amp if it goes to a speaker).

### Changed

- The warning for a shared port counts channels: several cables on a port are fine while their channels fit (two microphones into the 32 inputs of a desk); it warns when they add up to more.
- A cable with a port of a kind of signal at each end no longer warns that the element does not seem to handle that signal.

## 0.3.0 (2026-12-22)

The file format is now version 3; version 1 and 2 files open and are migrated. A file saved now does not open in 0.2.0, which says it comes from a newer scaena.

### Added

- **Generic fixtures:** 38 models without a brand, by family, power and optic: ellipsoidals fixed and zoom (750 W to 2.5 kW), Fresnels and PCs (650 W to 5 kW), PAR 64, 56, 36 and 16, floods and cyc lights, blinders, followspots, and LED fixtures and moving lights by family with typical DMX modes. Each takes the figures of one typical fixture, named in the inspector, with its source (`docs/research/generic-fixtures-2026-12-10.md`).
- **Optic of an instrument:** lens, angle or lamp (“25/50°”, “CP62”), with suggestions from its model; it draws the beam, and the lists, the PDF and the equipment count show it next to the model.
- **European theatre brands:** 40 models, next to ETC and Altman: ADB Europe (Fresnels, PCs, the 105 profiles and the ACP 1001 cyc), Strand (SL zooms, Cantata, Quartet), Selecon (Pacific, Acclaim, Rama), Teclumen CURVA (PC, Fresnel and the 18/36 profile), Spotlight Combi 12 (PC, ZS and ZW) and Robert Juliat (613SX, 710SX2, 713SX2 and 714SX2 profiles, 310H and 329H, Buxie, Korrigan and Super Korrigan followspots, ZEP2 LED profile, Dalis LED cyc). Most figures come from the maker's datasheet; Teclumen and Spotlight, whose sheets could not be read, from distributor and shop pages, said so in each note. Sources in `docs/research/european-fixtures-2026-12-10.md`.
- The generic 28-54° zoom ellipsoidal weighs 11 kg, from the 613SX sheet (it was 13 kg, estimated), and the generic moving hybrid has its angle, 2,5-20°, from the Robe Pointe sheet.
- **Model list by type:** the models that fit the instrument come first, generics before brands; the rest follow.

### Changed

- The four earlier generics (PAR 64, PAR 56, Fresnel 2 kW, PC 1 kW) keep their ids and now have sources; the Fresnel 2 kW has a weight and the PC 1 kW its beam range. The PAR 64 weighs 2.4 kg (was 3.6) and the PAR 56 1.6 kg (was 2), from housing weights.
- Followspots with a discharge lamp count what they draw through their power supply, not the lamp: the Robert Juliat Merlin 1515 is 3000 W (was 2500), and the generic 575 W and 1200 W followspots take the 720 W and 1550 W of their datasheets.
- The generic PC 1 kW takes the Robert Juliat 310HPC (8-63°, 8.5 kg): the 6-46° it had was the 310H Fresnel's.

## 0.2.0 (2026-11-19)

Changes after 0.1.0 (2026-11-12). The file format is now version 2; version 1 files open and are migrated.

### Added

- **Several desks:** each with its own channel numbers, patch and outputs, a selector in Inputs and Outputs, and one table per desk in the PDF and the reports.
- **Ports:** inputs and outputs of desks, stageboxes, interfaces, network gear, projectors, screens and cameras, filled from the library with typical values (marked as such); cables name the port at each end and carry several channels, stereo pairs, and USB signals; six new warnings. Several cables between the same two elements, drawn side by side, with a tip for identical ones.
- **Equipment view:** elements, connections and video in tables that edit in place, with filters and sorting; a Video section in the PDF; video links carry a format.
- **Inputs:** kind of source (microphone, DI, line, computer or player, other); show notes; a list type (setlist, run of show, programme) by package.
- **Plot:** handles to resize and to turn the selected element; webcam, tripods and selfie stick, and cleaner empty stands (853 symbols).
- **Lights and desks:** accessories and a focus note per instrument (printed in the focus chart); the console of a desk can be linked to its drawing on the plot.
- **Revisions travel:** the `.scaena` file and a duplicate carry the copy of every revision.
- **Saving:** the top bar says what the save is doing (unsaved, saving, saved, error with its reason and a retry, or no local library); the show is saved when the tab is left; a show with a value over a limit of the format is cut when saved and says so; a second tab with the same show is told instead of overwriting the first one; images the show no longer uses are not kept.
- **Error screen:** an interface error shows a page with a copy of the show to download and a reload button, instead of a blank page.
- **Warnings:** 41 rules.

### Fixed

- Space and the arrow keys on a focused button, checkbox or panel edge are no longer taken by the plot; single-character shortcuts act only with focus on the plot (WCAG 2.1.1 and 2.1.4).
- Deleting an element that owns channels renumbers the rest, frees their stereo partner and removes them from the monitor mixes.
- A turned text note is turned in the PDF too.
- Warnings name library elements in the interface language (they were always Spanish).
- The setlist table is headed «N.º», not «Canal»; the circuit and dimmer tables of the PDF say how many instruments and which units, instead of a mislabelled count.
- The PDF outputs list says who listens to each output; a rigging total with no known weights is blank instead of 0; cables between unnamed lights name the unit; the Yamaha CL1 is in the console library (weight to be confirmed).
- A focus point sitting over the selected element's own handles can be grabbed; the DXF keeps hidden layers frozen instead of switched on.
- The revision comparison names changes to contacts, schedule, setlist, hospitality, contract, notes, title block and the rest of the document.
- Dragging a luminaire's aim point is one undo step.
- Exported file names follow the language of the show.
- On a free-form stage, the first free spot, the default aim point and a new bar use the real bounds of the stage instead of a stand-in rectangle.
- The unused `view.greyscale` and circuit `dimmerId` fields are gone from the format; files that still carry them open.

## 0.1.0 (2026-11-12)

First public version: the first complete version of 2026-11-05 and everything added since.

### Added since 2026-11-05

- **Plot:** cables go around the elements in right angles (or straight, from the bottom bar), texts keep clear of cables and bars and have a white edge in the PDF, and the editor and the PDF share one scene; labels, mount names and connector texts place themselves so they do not collide, on screen and in the PDF, with a leader line when a label lands far from its element; any element label can be dragged to where you want it; venue DXF import draws ellipses, splines, curved polylines, scaled and mirrored blocks, rotated and aligned text, and leaves out hidden layers and paper space; the symbol legend goes beside the plan when that prints it larger; free-form stage with draggable points, proscenium, reference lines and permanent dimensions; venue background moved with the mouse; plot export to DXF; view toggles for labels, outlines and connection lines; resizable library and inspector panels; elements resized from the inspector; "swap for another of the same kind".
- **Library:** 843 line-art symbols, one SVG per item in `symbols/<category>/`, with a category filter; own layers and own items (SVG cleaned by a closed list); 653 fixtures from the Open Fixture Library with their DMX modes; dragging from the library to the plot; placing an element with suggested channels creates them; typical power for everything that plugs in; datasheet sizes with their source for 120 items, the rest estimated by kind of object (heights included).
- **Sound:** monitor mixes (who each output is for and how much of each channel it asks for), in a grid, the PDF and the outputs report; the patch comes from the cables (input port and lines on each audio cable; what is typed wins and a difference is flagged); Patch and Position columns, cables in the input and instrument lists, number wedges.
- **Lights:** control protocol per universe (DMX, sACN, Art-Net) with its network number and stage output; DMX mode and channels per fixture, overlaps found by range, consecutive addressing, DMX and IP address reports and a document section; aim by dragging with the beam wedge, work notes, equipment count, summary sheet, bar plan, magic sheet with its own layout, rack builder.
- **Production:** schedule counted back from the curfew.
- **Documents:** any number of plan pages, stage plan or light plot, each with its own layers, scale, title and luminaire tags (a tag per luminaire: unit, channel, colour) (unit, channel, colour), and a title block under every plan page; channel list in landscape and in blocks, logo on the cover, own document templates, comparing two revisions, cables report, power table, Greek and Cyrillic in the PDF.
- **Units and numbers:** feet and pounds everywhere in imperial shows (inspector, mounts, dialogs, warnings, tables, PDF) with the architectural print scales; numbers written in the language of the document (decimal comma in Spanish); wireless links, drawn dotted and left out of the cable list and cable lengths.
- **Warnings:** 34 rules (`channelNotCabled`, `outputNotCabled`, `dmxChainLong`, `networkLoop`, `universeRepeated`, `dmxBeyond`, `duplicatePatch`, `connectionMismatch`, `cableTooLong`, `ipDuplicate`, `stageCrossing`, `portTaken`, `portRange`, `patchMismatch`, `cableLinesShort` added); any warning can be muted.
- **Lights as RP-2 symbols:** a view toggle that draws luminaires as top-view outlines on the plot and in the PDF; on in the theatre example; the DXF always uses them.
- **Examples:** a full showcase that uses every feature, checked by a test so it stays complete, with a venue plan, a logo and two saved revisions; the 7 packages rewritten with complete data (cables, PA, desk, power, production, mixes, DMX addresses and universes, IPs); the rock band's keyboard goes through a stereo DI, the hi-hat has a small-diaphragm condenser and the DMX runs as one chain.
- **Interface:** the start screen imports a PDF or DXF as the background of a new show, and the main region is named after the view that is open; app defaults and grid settings; phone in landscape with a view rail.

### First complete version (2026-11-05)

- **Plot:** interactive 2D plan (camera, selection, drag with grid snap, align and distribute, groups, layers with dim and lock, measure, text), cables between elements, venue plan background from PDF or DXF with two-point calibration.
- **Library:** 48 symbols drawn for scaena, 29 lighting models and 28 audio models with sources, 7 show packages, 16 electrical regions, 62 programs.
- **Sound:** inputs and outputs edited in place, stereo pairs, phantom power by microphone type, order by instrument, signal flow.
- **Lights:** instruments, mounts, numbering, circuits, dimmers and phases with limits, side section.
- **Production:** setlist, day and build schedules, hospitality, contract, day sheet.
- **Documents:** rider PDF compiled in the browser with Typst (tagged, fonts embedded, print scale with scale bar), 9 reports with CSV, plot as PDF, SVG and PNG, input list as text.
- **Revisions** with comparison, restore and a one-page update sheet; local library with duplicates and own templates.
- **Warnings:** 18 validation rules with their reason in words, marks on rows and the plot, never blocking.
- **Interface:** Spanish and English, light and dark, keyboard access (skip link, Tab through plot elements), works on a phone (bottom tabs, sheets, two-finger gestures), installable, works offline.
- **Quality:** unit tests, Firefox end-to-end tests (also phone-sized and Chrome), axe on every view and dialog in both themes, a minimal structure check of the generated PDF in CI.
