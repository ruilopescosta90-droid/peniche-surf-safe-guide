export const CATEGORIES = ["escolas", "alojamento", "restaurantes", "mobilidade", "servicos"] as const;

export type CategoryId = (typeof CATEGORIES)[number];
export type ServiceType = "laundry" | "motorhome";

export interface Service {
  name: string;
  type: ServiceType;
  /** Google Maps link given by the owner. */
  mapsUrl: string;
}

/** Real local services, listed for free under "Serviços Essenciais". */
export const SERVICES: Service[] = [
  {
    name: "Super Clean Lavandaria",
    type: "laundry",
    mapsUrl: "https://maps.app.goo.gl/eKrzH5f8kzz12TzRA?g_st=ac",
  },
  {
    name: "Aqua Blue - Lavandaria Self Service Washstation",
    type: "laundry",
    mapsUrl: "https://maps.app.goo.gl/YRUwoZiZsBekoV2T6?g_st=ac",
  },
  {
    name: "Esfrega Lavandaria Self-Service",
    type: "laundry",
    mapsUrl: "https://maps.app.goo.gl/7zjML9bmNxvonVLQ7?g_st=ac",
  },
  {
    name: "ASA Peniche - Motorhome Park",
    type: "motorhome",
    mapsUrl: "https://maps.app.goo.gl/TeYKnBibnNa4YEWi9?g_st=ac",
  },
  {
    name: "Camper parking Atouguia da Baleia",
    type: "motorhome",
    mapsUrl: "https://maps.app.goo.gl/v5t6ewPSAbJPVvg5A",
  },
];
