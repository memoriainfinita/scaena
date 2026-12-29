# Lights

Turn on the **Lights** module (the theatre package already has it). Six sections (Instruments, Mounts, Electrical, Section, Magic sheet and Notes):

![Instruments](img/luces-instrumentos.png)

**Instruments:** unit, model, optic, mount, channel, dimmer, circuit, universe, address, DMX mode, colour and power. Models from the Open Fixture Library offer their DMX modes (the first is picked); for the rest, type how many DMX channels the fixture takes. **Address DMX** gives consecutive addresses in rigging order to every fixture whose channel count is known, moving to the next universe when one would not fit; fixtures on dimmers are left alone. Two fixtures whose ranges overlap are an error, and one running past 512 warns. The **DMX addresses** and **IP addresses** reports, and the *DMX and IP* section of the document, list them. Under the table, **Universes** says for each universe in use how it reaches the stage: protocol (DMX, sACN or Art-Net), its number on the network and where it comes out. The document prints it only if you fill something in, and two universes with the same number on one protocol are an error. Picking a **model** copies its weight and power. The list starts with the models **for this type** of instrument, generics first, and goes on with the rest; nothing is hidden. Generic models have no brand and are asked for as a rider asks for them: ellipsoidals fixed and zoom from 750 W to 2.5 kW, Fresnels and PCs from 650 W to 5 kW, PAR 64, 56, 36 and 16, floods and cyc lights, blinders, followspots, and LED fixtures and moving lights by family. They carry “≈”: their figures are those of one typical fixture, which the inspector names, not a datasheet of their own. The **optic** is the lens, angle or lamp of that instrument (“25/50°”, “26°”, “CP62”), typed or picked from the suggestions of its model. Write the angle with its degree sign: other numbers (“150mm”, “750 W”) are not read as one. It wins over the model's angle when drawing the beam, and the lists, the PDF and the **equipment count** show it next to the model, so twelve zoom ellipsoidals at 36° and four at 50° count as two rows. The inspector's model list also offers about 650 fixtures from the Open Fixture Library grouped by maker (mostly LED and moving lights); their weight and power are contributed by volunteers, so the panel says so and links to the fixture's page. **Number the instruments** gives units 1 to n by mount and left to right. Below, the **count by mount** with weight and power, and a warning when a bar is over its maximum load.

![Mounts](img/luces-montajes.png)

**Mounts:** bars, pipes, truss, booms and floor, each with name, ends, **height** and **maximum load**; drawn on the plot as a line with its name.

![Electrical](img/luces-electrica.png)

**Electrical:** power and amps per circuit at the region's voltage, each dimmer's maximum and the total per phase (L1 to L3). Enter each phase's breaker to be warned when it is exceeded.

Equipment that is not a light counts too. Amplifiers, speakers, desks, projectors, laptops, haze machines and similar items come with a typical power draw (an estimate, not a datasheet value; passive items such as microphones, cabinets or acoustic pianos have none), and the inspector's **Power draw** section lets you change it and choose the phase (L1 to L3) it is plugged into. Without a phase it is counted under "No phase". The **Power** report (Reports tab, CSV, and a table in the Electrical section of the PDF) lists every piece with its watts and amps, the lights, and the total. The Inputs and Instruments lists also show the cable that leaves each source (connector, length, destination) in a **Connections** column, also in the PDF (the column appears only when there is a cable to show; with several channel blocks side by side the compact table has none).

![Side section](img/luces-seccion.png)

**Section:** a side view, back to audience across and height up. It draws the stage deck (its height is set in **Show settings → Stage**) and every riser and platform on the plot with its own height; a mount's height is measured from the deck. Select a riser or platform to set its **height above the deck** in the inspector. If you give the proscenium an **opening height** (Show settings → Stage), the opening is drawn at the downstage edge with its height; turn the proscenium reference line off to hide it.

**Magic sheet:** every instrument as a circle with its channel (and colour) where it hangs, for the board operator to find a channel by position. It starts from the plan positions, but it has its own arrangement: drag an instrument, or focus it and use the arrow keys (100 mm; **Shift** 500 mm; **Alt** 20 mm) to put it where the operator wants it. Moving instruments here never moves them on the plan. Once the sheet is arranged the hanging positions are no longer drawn; **Reset arrangement** goes back to the plan positions. The PDF uses the same arrangement.

**Notes:** work notes (a task, optionally tied to the selected instrument) that can be ticked off and removed; they are also a report.

**Focus point:** on the plot, select a light and press **Set focus point**: a handle appears where it points and the plan draws the beam as a wedge. Drag the handle, or move it with the arrow keys; **Clear focus point** removes it. The focus chart reads from it.

The lighting reports (hookup, instrument schedule, circuits, dimmers, colour count, focus chart, labels, equipment count, channel cheat sheet, hanging plot and work notes) are in **Reports**. The **hanging plot** lists each mount's instruments in hanging order (left to right from the audience; a side tower along its own axis) with the weight and power of the mount.
