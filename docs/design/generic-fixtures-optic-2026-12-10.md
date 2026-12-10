# Generic fixtures and optic (2026-12-10)

Design approved by the user on 2026-12-10, with decisions A, B and C as recommended.

## State before

- `Luminaire` has `modelId` and no optic or angle (`src/model/schema.ts`). Power and weight live on the element and are copied from the model when one is chosen (`setFixtureModel`, `src/model/lights.ts`).
- `beamDegrees` reads the numbers of the model's `beam`; without a model there is no beam wedge on the plan.
- The model select offers the 27 theatre models whatever the placed type; `FixtureModel.kind` is read nowhere.
- Theatre models: 19 ETC and Altman, 2 Robert Juliat, 4 generics (PAR 64 1000 W, PAR 56 300 W, Fresnel 2 kW, PC 1 kW).
- Open Fixture Library: 653 entries, 441 `led`, 175 `moving`, 18 `smoke`, 15 `haze`, 4 `strobe`; no conventional fixture. Its 16 `Generic` entries are DMX faders.
- The equipment report groups by model, or by type when there is no model.

## Model (format 3)

- `Luminaire.optic`: text up to 40 characters, default empty, with suggestions ("25/50°", "26°", "CP62", "15-30°").
- `FORMAT_VERSION` 3, identity migration from 2: a 0.2.0 scaena refuses the file as newer instead of dropping the optic.
- `beamDegrees`: the luminaire's optic first, then the model's `beam`. PAR 64 lamp names (CP60, CP61, CP62, WFL) map to their angle.

## Catalogue

- Generic models in `FIXTURES`, brand "Generic", `estimate: true`, bilingual name, power, weight, typical optic or range, source URL per figure where one exists.
- Conventional: ellipsoidal fixed and zoom (575/750 W, 1 kW, 2 kW); Fresnel and PC (650 W, 1, 2, 5 kW); PAR 64, 56, 36 (pinspot), 16; asymmetric cyc 1 kW; cyc 1 to 4 cells; flood 500 and 1000 W; blinder 2, 4, 8 lamps; followspot 1200 W, 575 W HMI, LED.
- LED by family: RGBW PAR, LED profile, LED Fresnel, wash, spot, beam and hybrid movers, bar, strobe, blinder. Typical DMX modes, marked as estimates.
- Every model names the library types it fits.
- Values and sources: `docs/research/generic-fixtures-2026-12-10.md`.

## Interface

- Model select: "Compatible with this type" first (generics first), then the other theatre models and the OFL. Nothing hidden.
- Optic field next to Model in the luminaire panel, and as a column in the Lights table.

## Output

- The model cell in PDF, reports and CSV reads "model · optic".
- The equipment report groups by model and optic.

## Not in this design

- European brands (ADB, Strand, Selecon, Teclumen, Spotlight, more Robert Juliat): a later batch with datasheets.
- Optic on the luminaire label of the light plot (decision B).

## Built (2026-12-10)

- `Luminaire.optic` (`src/model/schema.ts`), `FORMAT_VERSION` 3 with an identity migration (`src/model/migrate.ts`).
- `opticDegrees` and `beamDegrees` (`src/model/lights.ts`): PAR lamp codes by name, read as PAR 64 lamps (CP60/VNSP 11°, CP61/NSP 12°, CP62/MFL 25°) unless the model is the generic PAR 56 or the optic says "56" (NSP 12°, MFL 17°, WFL 25°); a WFL on a PAR 64 has no source and falls back to the model. Otherwise the widest angle in the text, ignoring "PAR nn". `instrumentText` gives "model · optic" for every output.
- 38 generics in `src/library/models.ts`: `name` (es, en), `from` (the representative fixture, shown in the inspector), `types`, `optics` (suggestions), `note` (remarks such as "peso sin dato"). The LED and moving generics take the DMX modes of their representative as channel counts ("9 ch"). The four earlier ids stay.
- `KIND_TYPES` and `fitsType`: models without their own `types` fit by kind.
- Model select (`src/ui/Lights.tsx`): "For this type", then "Other theatre and generic", then the OFL by maker in the inspector. Optic field with a datalist (the model's optics, then common lenses and lamps); the model's beam is the placeholder only when it is a plain angle.
- Equipment report groups by model and optic; a luminaire without a model groups by type and optic.
- Theatre example: the three ellipsoidals of bar 2 are `generic.ers-750` at 36°. Full showcase: its two ellipsoidals are `generic.ers-750-zoom-25-50` at 36°.

## Examples and docs

- The theatre example and the full showcase use the optic (`package-showcase.test.ts`).
- Guide (en, es), README, CHANGELOG.
