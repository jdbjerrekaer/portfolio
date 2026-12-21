import { resolveAssetSrc } from "@/lib/utils/paths";

export const sectors = [
  "Energy",
  "Telecom",
  "Charities",
  "Media",
  "Health and lifestyle",
  "Unions and services",
  "Local businesses and clubs",
] as const;

export interface ClientLogo {
  name: string;
  src: string;
  /** Size of the trimmed file; the wall uses the shape to give every logo the same visual weight. */
  width: number;
  height: number;
  /** Without one, the logo only counts towards "All". */
  sector?: (typeof sectors)[number];
  url?: string;
}

export const clientLogos: ClientLogo[] = [
  { name: "Fortum", src: resolveAssetSrc("/brand_logos/brand-029.png"), width: 686, height: 253, sector: "Energy" },
  { name: "E.ON", src: resolveAssetSrc("/brand_logos/brand-05.png"), width: 300, height: 89, sector: "Energy" },
  { name: "Andel Energi", src: resolveAssetSrc("/brand_logos/brand-02.png"), width: 300, height: 55, sector: "Energy" },
  { name: "Modstrøm", src: resolveAssetSrc("/brand_logos/brand-020.png"), width: 300, height: 46, sector: "Energy" },
  { name: "Energi+", src: resolveAssetSrc("/brand_logos/brand-014.png"), width: 300, height: 72, sector: "Energy" },
  { name: "Ishavskraft", src: resolveAssetSrc("/brand_logos/brand-015.png"), width: 296, height: 51, sector: "Energy" },
  { name: "SEF Energi", src: resolveAssetSrc("/brand_logos/brand-033.png"), width: 300, height: 91, sector: "Energy" },
  { name: "Lokal-Energi", src: resolveAssetSrc("/brand_logos/brand-019.png"), width: 188, height: 96, sector: "Energy" },
  { name: "Grøn El-Forsyning", src: resolveAssetSrc("/brand_logos/brand-037.png"), width: 297, height: 100, sector: "Energy" },
  { name: "Dansk Strøm", src: resolveAssetSrc("/brand_logos/brand-040.png"), width: 900, height: 188, sector: "Energy" },
  { name: "Telia", src: resolveAssetSrc("/brand_logos/brand-013.png"), width: 255, height: 100, sector: "Telecom" },
  { name: "Telmore", src: resolveAssetSrc("/brand_logos/brand-026.png"), width: 298, height: 33, sector: "Telecom" },
  { name: "DNA", src: resolveAssetSrc("/brand_logos/brand-010.png"), width: 102, height: 100, sector: "Telecom" },
  { name: "Elisa", src: resolveAssetSrc("/brand_logos/brand-030.png"), width: 160, height: 62, sector: "Telecom" },
  { name: "OneCall", src: resolveAssetSrc("/brand_logos/brand-021.png"), width: 300, height: 87, sector: "Telecom" },
  { name: "Talkmore", src: resolveAssetSrc("/brand_logos/brand-025.png"), width: 300, height: 57, sector: "Telecom" },
  { name: "Moi", src: resolveAssetSrc("/brand_logos/brand-039.png"), width: 319, height: 119, sector: "Telecom" },
  { name: "eesy", src: resolveAssetSrc("/brand_logos/brand-036.png"), width: 300, height: 100, sector: "Telecom" },
  { name: "UNICEF", src: resolveAssetSrc("/brand_logos/brand-06.png"), width: 186, height: 100, sector: "Charities" },
  { name: "Amnesty International", src: resolveAssetSrc("/brand_logos/brand-01.png"), width: 238, height: 100, sector: "Charities" },
  { name: "Red Barnet", src: resolveAssetSrc("/brand_logos/brand-024.png"), width: 280, height: 82, sector: "Charities" },
  { name: "Plan Børnefonden", src: resolveAssetSrc("/brand_logos/brand-023.png"), width: 1182, height: 449, sector: "Charities" },
  { name: "Hjerteforeningen", src: resolveAssetSrc("/brand_logos/brand-09.png"), width: 300, height: 76, sector: "Charities" },
  { name: "Lungeforeningen", src: resolveAssetSrc("/brand_logos/brand-07.png"), width: 300, height: 61, sector: "Charities" },
  { name: "Jyllands-Posten", src: resolveAssetSrc("/brand_logos/brand-016.png"), width: 300, height: 37, sector: "Media" },
  { name: "Ekstra Bladet", src: resolveAssetSrc("/brand_logos/brand-08.png"), width: 88, height: 76, sector: "Media" },
  { name: "Idényt", src: resolveAssetSrc("/brand_logos/brand-035.png"), width: 272, height: 100, sector: "Media" },
  { name: "Femina", src: resolveAssetSrc("/brand_logos/brand-028.png"), width: 180, height: 180, sector: "Media" },
  { name: "Seiska", src: resolveAssetSrc("/brand_logos/brand-027.png"), width: 360, height: 360, sector: "Media" },
  { name: "Apopro", src: resolveAssetSrc("/brand_logos/brand-042.png"), width: 900, height: 211, sector: "Health and lifestyle" },
  { name: "VitaePro", src: resolveAssetSrc("/brand_logos/brand-032.png"), width: 300, height: 92, sector: "Health and lifestyle" },
  { name: "Oslo Skin Lab", src: resolveAssetSrc("/brand_logos/brand-022.png"), width: 106, height: 100, sector: "Health and lifestyle" },
  { name: "Sisi Copenhagen", src: resolveAssetSrc("/brand_logos/brand-031.png"), width: 171, height: 80, sector: "Health and lifestyle" },
  { name: "Vesterålen's", src: resolveAssetSrc("/brand_logos/brand-034.png"), width: 710, height: 140, sector: "Health and lifestyle" },
  { name: "Comforth Scandinavia", src: resolveAssetSrc("/brand_logos/brand-038.png"), width: 900, height: 239, sector: "Health and lifestyle" },
  { name: "Djøf", src: resolveAssetSrc("/brand_logos/brand-012.png"), width: 179, height: 100, sector: "Unions and services" },
  { name: "DM", src: resolveAssetSrc("/brand_logos/brand-04.png"), width: 52, height: 100, sector: "Unions and services" },
  { name: "Det Faglige Hus", src: resolveAssetSrc("/brand_logos/brand-03.png"), width: 300, height: 61, sector: "Unions and services" },
  { name: "TjenesteTorget", src: resolveAssetSrc("/brand_logos/brand-011.png"), width: 300, height: 53, sector: "Unions and services" },
  { name: "Auto Next Viborg", src: resolveAssetSrc("/brand_logos/auto-next-viborg.png"), width: 482, height: 73, sector: "Local businesses and clubs" },
  { name: "Billigskadedyr Prof", src: resolveAssetSrc("/brand_logos/billigskadedyr.png"), width: 727, height: 114, sector: "Local businesses and clubs" },
  { name: "Viborg Karate Skole", src: resolveAssetSrc("/brand_logos/viborg-karate-skole.png"), width: 141, height: 119, sector: "Local businesses and clubs" },
  { name: "Viborg Motionscenter", src: resolveAssetSrc("/brand_logos/viborg-motionscenter.png"), width: 150, height: 131, sector: "Local businesses and clubs" },
  { name: "Adtraction", src: resolveAssetSrc("/brand_logos/brand-017.png"), width: 300, height: 72 },
  { name: "Adservice", src: resolveAssetSrc("/brand_logos/brand-018.png"), width: 299, height: 70 },
  { name: "Adentium", src: resolveAssetSrc("/brand_logos/brand-041.png"), width: 280, height: 166 },
];
