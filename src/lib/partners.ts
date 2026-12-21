import escola1 from "@/assets/partners/escola-1.jpg";
import escola2 from "@/assets/partners/escola-2.jpg";
import alojamento1 from "@/assets/partners/alojamento-1.jpg";
import alojamento2 from "@/assets/partners/alojamento-2.jpg";
import restaurante1 from "@/assets/partners/restaurante-1.jpg";
import restaurante2 from "@/assets/partners/restaurante-2.jpg";
import loja1 from "@/assets/partners/loja-1.jpg";
import loja2 from "@/assets/partners/loja-2.jpg";

export const CATEGORIES = [
  { id: "escolas", label: "Escolas de Surf" },
  { id: "alojamento", label: "Alojamento" },
  { id: "restaurantes", label: "Restaurantes/Cafés" },
  { id: "lojas", label: "Surf Shops" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export interface Partner {
  id: string;
  category: CategoryId;
  name: string;
  place: string;
  description: string;
  photo: string;
  lat: number;
  lon: number;
  /** Digits only, with country code. */
  whatsapp?: string;
  offer: { title: string; code: string };
}

export const PARTNERS: Partner[] = [
  {
    id: "mare-viva",
    category: "escolas",
    name: "Escola de Surf Maré Viva",
    place: "Baleal",
    description: "Aulas para iniciantes em grupos pequenos, com prancha e fato incluídos.",
    photo: escola1,
    lat: 39.3695,
    lon: -9.3385,
    whatsapp: "351910000001",
    offer: { title: "10% de desconto na primeira aula", code: "MAREVIVA10" },
  },
  {
    id: "supertubos-surf-academy",
    category: "escolas",
    name: "Supertubos Surf Academy",
    place: "Peniche",
    description: "Treino técnico e aulas avançadas com vídeo-análise depois de cada sessão.",
    photo: escola2,
    lat: 39.3465,
    lon: -9.3625,
    whatsapp: "351910000002",
    offer: { title: "Aluguer de fato grátis na aula", code: "TUBOS-FATO" },
  },
  {
    id: "casa-do-farol",
    category: "alojamento",
    name: "Casa do Farol Surf Hostel",
    place: "Peniche",
    description: "Hostel com terraço, arrumação para pranchas e pequeno-almoço cedo.",
    photo: alojamento1,
    lat: 39.3575,
    lon: -9.3795,
    offer: { title: "5 € de desconto por noite", code: "FAROL5" },
  },
  {
    id: "dunas-guesthouse",
    category: "alojamento",
    name: "Dunas Guesthouse",
    place: "Baleal",
    description: "Quartos com vista para o mar a dois minutos a pé da praia.",
    photo: alojamento2,
    lat: 39.3715,
    lon: -9.3375,
    offer: { title: "Pequeno-almoço oferecido", code: "DUNAS-PA" },
  },
  {
    id: "tasca-do-pescador",
    category: "restaurantes",
    name: "Tasca do Pescador",
    place: "Porto de Peniche",
    description: "Peixe fresco da lota, sardinha assada e caldeirada à moda de Peniche.",
    photo: restaurante1,
    lat: 39.3555,
    lon: -9.3765,
    offer: { title: "Sobremesa oferecida ao jantar", code: "PESCADOR" },
  },
  {
    id: "cafe-da-onda",
    category: "restaurantes",
    name: "Café da Onda",
    place: "Baleal",
    description: "Café de especialidade, tostas e taças de açaí para depois do surf.",
    photo: restaurante2,
    lat: 39.3705,
    lon: -9.338,
    offer: { title: "Café grátis com qualquer taça", code: "ONDA-CAFE" },
  },
  {
    id: "peniche-board-store",
    category: "lojas",
    name: "Peniche Board Store",
    place: "Peniche",
    description: "Pranchas novas e usadas, fatos e acessórios das principais marcas.",
    photo: loja1,
    lat: 39.359,
    lon: -9.3775,
    offer: { title: "15% de desconto em acessórios", code: "BOARD15" },
  },
  {
    id: "oficina-das-pranchas",
    category: "lojas",
    name: "Oficina das Pranchas",
    place: "Ferrel",
    description: "Reparações rápidas de pranchas e shapes feitos por medida.",
    photo: loja2,
    lat: 39.3655,
    lon: -9.3175,
    offer: { title: "10% de desconto em reparações", code: "OFICINA10" },
  },
];

export function getPartner(id: string): Partner | undefined {
  return PARTNERS.find((p) => p.id === id);
}

export function directionsUrl(p: Pick<Partner, "lat" | "lon">): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;
}

export function whatsappUrl(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
