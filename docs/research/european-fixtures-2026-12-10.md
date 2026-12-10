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

ACP 1001 asymmetric cyclorama (second round): 625/1000/1250 W, 5 kg (the pole-operated ACP 1001 P is 6 kg), 390 × 450 × 230 mm. From ADB's ACP 1000 sheet (DS-7021-F-06r, French) on a rental company's site, http://www.nt-event.fr/wp-content/uploads/2018/09/FT_ACP1001_ADB_NT_EVENT.pdf.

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

Neither has a manufacturer datasheet that could be read: Teclumen's site no longer resolves (DNS failure on 2026-12-10), and Spotlight's catalogue pages on archiexpo return 403. A second round, the same day, took the figures from distributor and shop pages, each marked as such in the model's note:

| Model | Lamp | Angle | Weight | Source |
|---|---|---|---|---|
| Teclumen CURVA PC1200 | 1000/1200 W | 8-60° | 6.4 kg net (8 kg gross) | https://proone.com.vn/product/teclumen-curva-pc1200-black/ (distributor; repeats Teclumen's product page) |
| Teclumen CURVA F1200 Eco | 1000/1200 W | 10-56° | 5.8 kg (another distributor, dhtgroup.vn, gives 5.3 kg net) | https://www.musicstore.com/en_US/USD/TECLUMEN-Theaterspot-Curva-1200-F-ECO-Bulb-GX-9-5-1000-1200/art-LIG0000928-000 |
| Teclumen Profile Curva 18/36 | 650/1000/1200 W | 18-36° | 12 kg net (14 kg gross) | https://dhtgroup.vn/product/teclumen-profile-1000w-1200w-curva-18-36-2/ |
| Spotlight Combi 12 PC | 1200 W | 4-63° | 6.8 kg | https://www.focon-showtechnic.com/artikeldetails.aspx?WPParams=50C9D4C6C5D2E6BDA5A98693A396 (shop) |
| Spotlight Combi 12 ZS | 1200 W | 13-35° | 9.8 kg | https://www.focon-showtechnic.com/artikeldetails.aspx?WPParams=50C9D4C6C5D2E6BDA5A98693A59A (shop) |
| Spotlight Combi 12 ZW | 1200 W | 24-50° | 9.1 kg | https://www.focon-showtechnic.com/web.aspx?PageID=27&WebPortalCmd=13&WPParams=53BCD9AEB1DDD9E9C2D3B59EB787BDE5C6C9D7B3E3BBB89EA28295A2 (shop) |

The shop pages do not say whether the weight is net or packed. Spotlight's own catalogue gives 9.8 kg net and 11.5 kg packed for the COM 12 ZS (search excerpt), which matches the shop figure. A Polish shop gives 8.1 kg for the Combi 12 PC; the 6.8 kg stays.

Left out: the Spotlight Figura 12 ZS and ZW. The only page about them (lightpartner.dk) answers with a bot check, and the Combi is a different range.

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

Added in the second round, the same day, from Robert Juliat's own sheets on robertjuliat.com, whose PDF text was extracted:

| Model | Source | Angle | Weight | Power | Datasheet |
|---|---|---|---|---|---|
| 613SX | 1000/1200 W tungsten | 28-54° | 11 kg (14.5 kg packed) | 1200 W | https://www.robertjuliat.com/Product_Specifications/Fiches_EN/Standard/DSEN045_613SX.pdf |
| 710SX2 | 2000/2500 W tungsten | 10-25° | 23 kg (27 kg packed) | 2500 W | https://www.robertjuliat.com/Product_Specifications/Fiches_EN/Standard/DSEN065_710SX2.pdf |
| 714SX2 | 2000/2500 W tungsten | 15-40° | 20 kg (23.2 kg packed) | 2500 W | https://www.robertjuliat.com/Product_Specifications/Fiches_EN/Standard/DSEN074_714SX2.pdf |
| Korrigan 1011+ | 1200 W HMI | not given | 29 kg | 1200 W, the lamp | https://www.la-bs.com/Objets/KORRIGAN-B_ec.pdf |

The Korrigan figures come from its technical manual (DocTech1011_B_C), not a datasheet: the 29 kg is on the identification plate of the 1011+ head, and the 1200 W is the lamp's absorbed power. The manual gives neither the consumption with the power supply nor the zoom angles, so this followspot, unlike the others, carries the lamp power.

The generic 28-54° zoom ellipsoidal now takes the 613SX's 11 kg; it carried 13 kg estimated from the 614SX.

The generic followspots now take the Buxie and Super Korrigan consumption, and the generic PC 1 kW the 310HPC: the 6-46° it carried before is the 310HF's.
