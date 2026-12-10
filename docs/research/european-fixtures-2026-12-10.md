# European theatre fixtures: datasheet values (2026-12-10)

The brand models added to `src/library/models.ts` next to ETC and Altman, approved with the user on 2026-12-10. Each figure was read from the datasheet named in its row: the PDFs were fetched, their text extracted, and the weight, power and angle lines read. Power is the highest lamp a fixture takes ("1000/1200 W" gives 1200 W), or the total consumption where the sheet gives one (followspots and LED). A model whose sheet could not be read or did not give its weight is left out; the generics cover it.

## ADB Europe (Belgium)

Sheet DF 5111 (French), https://www.la-bs.com/Objets/F101_dt.pdf. In this range the PC (prism-convex) models are the C103 and C203; the C101 (10-65°, 8 kg) and C201 (5-65°, 12.6 kg) are plano-convex and are not in the catalogue.

| Model | Lamp | Field angle | Net weight |
|---|---|---|---|
| F101 Fresnel | 1000/1200 W | 13-59° | 6 kg |
| C103 PC | 1000/1200 W | 7-61° | 9.6 kg |
| F201 Fresnel | 2000 W | 12-61° | 9.6 kg |
| C203 PC | 2000 W | 8-58° | 12.6 kg |

Europe 105 profiles, from search excerpts of the series sheets (https://www.la-bs.com/Objets/DSN105_dt.pdf and the ADB Europe 105 manual; the canonbase.eu copy returned 404): DN 105 9-20°, DS 105 15-31°, DW 105 15-38°, DVW 105 38-57°, 1000/1200 W, 14 kg net for the series (710 × 340 × 420 mm). The sheet gives one weight for all four.

## Strand (United Kingdom)

| Model | Lamp | Angle | Weight | Source |
|---|---|---|---|---|
| SL 15/32 | 600 W | 15-32° | 7 kg | https://www.theatrecrafts.com/archive/documents/slcoolzoom_15_32_23_50_datasheetA4.pdf |
| SL 23/50 | 600 W | 23-50° | 6.9 kg | same |
| Cantata F | 1200 W | 9-44° | 5.8 kg | https://www.theatrecrafts.com/archive/documents/cantatafpc.pdf |
| Cantata PC | 1200 W | 5-47° | 7.2 kg | same |
| Quartet F | 650 W | 10-40° | 3.1 kg | https://www.theatrecrafts.com/archive/documents/quartetmk2_1998.pdf |
| Quartet PC | 650 W | 7.5-55.5° | 3.3 kg | same |

The Cantata sheet gives no angles, only beam diameter factors (diameter = factor × throw): F 0.15 and 0.81, PC 0.08 and 0.87. The angles are 2·atan(factor / 2). Another Strand text gives 8.7-50.7° (half peak) for the F.

## Selecon (New Zealand)

| Model | Lamp | Angle | Weight | Source |
|---|---|---|---|---|
| Pacific 14-35 | 600/800 W or 1000 W | 14-35° | 9.8 kg | https://www.theatrecrafts.com/archive/documents/pacific_1435.pdf |
| Pacific 23-50 | 600/800 W or 1000 W | 23-50° | 8.7 kg | https://www.theatrecrafts.com/archive/documents/pacific_2350.pdf |
| Acclaim Fresnel | 650 W | 6-60° | 3.36 kg (an older sheet says 2.8) | https://www.theatrecrafts.com/archive/documents/Acclaim_Fresnel_SpecSheet.pdf |
| Acclaim PC | 650 W | 4-64° | 3.5 kg | https://www.theatrecrafts.com/archive/documents/selecon_acclaim_pc_230V.pdf |
| Rama 150 Fresnel | 1000/1200 W | 7-50° | 5.3 kg | https://www.theatrecrafts.com/archive/documents/rama_150_fft_fresnel.pdf |
| Rama 175 PC | 2000 W | 4.5-62° | 7.5 kg | https://www.theatrecrafts.com/archive/documents/rama_175_ft_pc__spec_sheet.pdf |

## Teclumen and Spotlight (Italy)

Neither has a datasheet that could be read: Teclumen's site did not resolve on 2026-12-10 and Spotlight's catalogue pages refused the fetch. What search excerpts gave:

- Teclumen CURVA PC1200: 6.4 kg net, from Teclumen's product page (http://spotlights.teclumen.it/en/scheda-prodotto/172/18/curva-pc1200-black.html). Angle not given.
- Teclumen CURVA F1200 Eco: 5.3 kg net, from a distributor (https://dhtgroup.vn/product/teclumen-curva-f1200-eco-black/). Angle not given.
- Spotlight Combi 12 PC: 6.8 kg, from Spotlight's catalogue excerpt (https://pdf.archiexpo.com/pdf/spotlight/com-12-pc/56998-356907.html). Angle not given.

Left out: the CURVA profile and the Spotlight Figura 12 ZS and ZW zooms (the excerpt gives 9.8 and 9.1 kg without saying which is which).

## Robert Juliat (France)

| Model | Source | Angle | Weight | Power | Datasheet |
|---|---|---|---|---|---|
| 713SX2 | 2000/2500 W tungsten | 29-50° | 18 kg | 2500 W | https://www.imlight.ru/files/PDF/svet/RJ/PROFILNUE/LAMPA/700SX2/713sx2_pasport_en.pdf |
| 310HF | 1000/1200 W | 6-46° | 7.7 kg | 1200 W | https://www.la-bs.com/Objets/310HF_dt.pdf |
| 310HPC | 1000/1200 W, plano-convex | 8-63° | 8.5 kg | 1200 W | https://www.la-bs.com/ObjetsMultimedia/387/FR/310HPC_ROBERT-JULIAT_dt.pdf |
| 329HF | 2000/2500 W | 7-49° | 14 kg | 2500 W | https://www.la-bs.com/Objets/329HF_dt.pdf |
| 329HPC | 2000/2500 W, plano-convex | 16-72° | 14 kg | 2500 W | https://www.la-bs.com/Objets/329HPC_dt.pdf |
| Buxie 1124D | 575 W MSD | 10.5-22.5° | 16 kg head, 2.8 kg PSU | 720 W consumption | https://www.imlight.ru/files/PDF/svet/RJ/SLEDYASHIE/BUXIE/buxie-1124d_tehnicheskaya_dokumentaciya_en.pdf |
| Super Korrigan 1149 | 1200 W HMI | 7-14.5° | 33 kg head, 24 kg magnetic PSU | 1550 W consumption | https://www.imlight.ru/files/PDF/svet/RJ/SLEDYASHIE/SUPER_KORRIGAN/super_korrigan-1149_tehnicheskaya_dokumentaciya_en.pdf |
| ZEP2 661SX2 | LED 300 W cool white | 11-26° | 18 kg | 295 W maximum consumption | https://muzcentre.ru/download/pdf/Robert%20Juliat%20ZEP2%20661SX2%20CW.pdf |
| Dalis 860 | 8-colour LED 300 W | asymmetric | 11 kg | 285 W consumption | https://goknight.com/content/documentation/DSEN241_860.pdf |

Left out: the 613SX (its sheet gives no weight), the 710SX2 and 714SX2 (sheets refused or unreachable; the series table does not say which angles go with which model), and the Korrigan 1011+ (HMI 1200 W, 5/9°, no weight).

The generic followspots now take the Buxie and Super Korrigan consumption, and the generic PC 1 kW the 310HPC: the 6-46° it carried before is the 310HF's.
