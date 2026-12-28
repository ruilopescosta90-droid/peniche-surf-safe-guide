export const CATEGORIES = [
  "escolas",
  "alojamento",
  "restaurantes",
  "mobilidade",
  "servicos",
] as const;

export type CategoryId = (typeof CATEGORIES)[number];
export type ServiceType = "laundry" | "motorhome";

export interface Service {
  name: string;
  type: ServiceType;
  /** Short address verified from the owner's Google Maps link. */
  address: string;
  lat: number;
  lng: number;
  /** Google Maps link given by the owner. */
  mapsUrl: string;
  /** Photo of the place, supplied by the owner (SVG wrapping a WebP crop,
   *  same text-only publishing pattern as the beach aerials). */
  image: string;
}

/** Real local services, listed for free under "Serviços Essenciais". */
export const SERVICES: Service[] = [
  {
    name: "Super Clean Lavandaria",
    address: "R. Mal. Gomes Freire de Andrade 5, Peniche",
    lat: 39.358518,
    lng: -9.380469,
    type: "laundry",
    mapsUrl: "https://maps.app.goo.gl/7zjML9bmNxvonVLQ7?g_st=ac",
    image: "/services/super-clean.svg",
  },
  {
    name: "Aqua Blue - Lavandaria Self Service Washstation",
    address: "Av. do Porto de Pesca 54, Peniche",
    lat: 39.358428,
    lng: -9.373829,
    type: "laundry",
    mapsUrl: "https://maps.app.goo.gl/eKrzH5f8kzz12TzRA?g_st=ac",
    image: "/services/aqua-blue.svg",
  },
  {
    name: "Esfrega Lavandaria Self-Service",
    address: "Tv. da Horta 16, Peniche",
    lat: 39.36491,
    lng: -9.37762,
    type: "laundry",
    mapsUrl: "https://maps.app.goo.gl/YRUwoZiZsBekoV2T6?g_st=ac",
    image: "/services/esfrega.svg",
  },
  {
    name: "ASA Peniche - Motorhome Park",
    address: "R. da Liberdade 12, Peniche",
    lat: 39.366275,
    lng: -9.379217,
    type: "motorhome",
    mapsUrl: "https://maps.app.goo.gl/TeYKnBibnNa4YEWi9?g_st=ac",
    image: "/services/asa-peniche.svg",
  },
  {
    name: "Camper parking Atouguia da Baleia",
    address: "Av. da Praia 4, Atouguia da Baleia",
    lat: 39.325449,
    lng: -9.352917,
    type: "motorhome",
    mapsUrl: "https://maps.app.goo.gl/v5t6ewPSAbJPVvg5A",
    image: "/services/camper-atouguia.svg",
  },
];
