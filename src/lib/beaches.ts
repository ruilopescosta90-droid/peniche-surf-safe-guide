import type { Localized } from "./messages";
import type { BeachProfile, Bottom, LatLon } from "./surf";

export interface Beach extends BeachProfile, LatLon {
  id: string;
  name: string;
  /** Safety warning for this beach: Portuguese as given by the owner, plus translations. */
  warning: Localized;
  /** Only set where the warning says what the bottom is. */
  bottom?: Bottom;
}

/** The 16 beaches of the Peniche council, north to south along the coast. */
export const BEACHES: Beach[] = [
  {
    id: "belgas",
    name: "Praia dos Belgas",
    lat: 39.4165,
    lon: -9.252557,
    favourableWinds: ["E", "SE", "S"],
    warning: {
      pt: "Fundos mistos de areia e rocha; correntes fortes com mar grande.",
      en: "Mixed sand and rock bottom; strong currents when the sea is big.",
      fr: "Fonds mixtes de sable et de roche ; courants forts par grosse mer.",
      es: "Fondos mixtos de arena y roca; corrientes fuertes con mar grande.",
    },
    bottom: "Areia e rocha",
    exposure: 0.9,
    minLevel: "Intermédio",
  },
  {
    id: "pico-da-mota",
    name: "Praia do Pico da Mota",
    lat: 39.3873,
    lon: -9.297384,
    favourableWinds: ["E", "SE", "S"],
    warning: {
      pt: "Fundo misto; atenção aos agueiros em dias de ondulação forte.",
      en: "Mixed bottom; watch for rip currents on days with strong swell.",
      fr: "Fond mixte ; attention aux courants d'arrachement les jours de forte houle.",
      es: "Fondo mixto; atención a las corrientes de resaca en días de mar de fondo fuerte.",
    },
    bottom: "Areia e rocha",
    exposure: 0.9,
    minLevel: "Intermédio",
  },
  {
    id: "almagreira",
    name: "Praia da Almagreira",
    lat: 39.3765,
    lon: -9.3315,
    favourableWinds: ["S", "SE", "E"],
    warning: {
      pt: "Acesso por terra batida; bancadas de areia e rocha.",
      en: "Access by dirt track; sand and rock reefs.",
      fr: "Accès par piste en terre ; bancs de sable et de roche.",
      es: "Acceso por pista de tierra; bancos de arena y roca.",
    },
    bottom: "Areia e rocha",
    exposure: 0.9,
    minLevel: "Intermédio",
  },
  {
    id: "baleal-norte",
    name: "Praia do Baleal Norte",
    lat: 39.3735,
    lon: -9.3395,
    favourableWinds: ["S", "SE", "E"],
    warning: {
      pt: "Zona muito procurada por escolas de surf; atenção à multidão na água.",
      en: "Very popular with surf schools; watch out for crowds in the water.",
      fr: "Zone très fréquentée par les écoles de surf ; attention à la foule dans l'eau.",
      es: "Zona muy frecuentada por escuelas de surf; atención a la multitud en el agua.",
    },
    exposure: 0.8,
    minLevel: "Iniciante",
  },
  {
    id: "lagido",
    name: "Praia do Lagido",
    lat: 39.3755,
    lon: -9.3425,
    favourableWinds: ["S", "SE", "E"],
    warning: {
      pt: "Bancada de rocha; cuidado na maré vazia.",
      en: "Rock reef; take care at low tide.",
      fr: "Dalle rocheuse ; prudence à marée basse.",
      es: "Fondo de roca; cuidado con la marea baja.",
    },
    bottom: "Rocha",
    exposure: 0.9,
    minLevel: "Intermédio",
  },
  {
    id: "prainha",
    name: "Prainha / Baleal Sul",
    lat: 39.3695,
    lon: -9.3415,
    favourableWinds: ["N", "NE", "NW"],
    warning: {
      pt: "Em dias calmos, baía muito abrigada, indicada para iniciantes e famílias.",
      en: "On calm days, a very sheltered bay, suited to beginners and families.",
      fr: "Par mer calme, baie très abritée, adaptée aux débutants et aux familles.",
      es: "En días tranquilos, bahía muy resguardada, adecuada para principiantes y familias.",
    },
    exposure: 0.35,
    minLevel: "Iniciante",
  },
  {
    id: "cantinho-da-baia",
    name: "Cantinho da Baía",
    lat: 39.3655,
    lon: -9.3455,
    favourableWinds: ["S", "SW", "SE"],
    warning: {
      pt: "Em dias calmos, fundo de areia extenso, indicado para aprendizagem.",
      en: "On calm days, a wide sandy bottom, suited to learning.",
      fr: "Par mer calme, fond de sable étendu, adapté à l’apprentissage.",
      es: "En días tranquilos, fondo de arena amplio, adecuado para aprender.",
    },
    bottom: "Areia",
    exposure: 0.5,
    minLevel: "Iniciante",
  },
  {
    id: "meio-da-baia",
    name: "Praia do Meio da Baía",
    lat: 39.3605,
    lon: -9.3575,
    favourableWinds: ["S", "SW", "SE"],
    warning: {
      pt: "Areal amplo com picos espalhados; atenção às correntes de retorno.",
      en: "Wide beach with scattered peaks; watch for rip currents.",
      fr: "Vaste plage avec des pics dispersés ; attention aux courants d'arrachement.",
      es: "Arenal amplio con picos repartidos; atención a las corrientes de resaca.",
    },
    bottom: "Areia",
    exposure: 0.65,
    minLevel: "Iniciante",
  },
  {
    id: "cova-da-alfarroba",
    name: "Praia da Cova da Alfarroba",
    lat: 39.36048,
    lon: -9.36404,
    favourableWinds: ["S", "SW", "SE"],
    warning: {
      pt: "Fundo de areia, com bons acessos e apoios de praia.",
      en: "Sandy bottom with good access and beach facilities.",
      fr: "Fond de sable, avec de bons accès et des services de plage.",
      es: "Fondo de arena con buenos accesos y servicios de playa.",
    },
    bottom: "Areia",
    exposure: 0.6,
    minLevel: "Iniciante",
  },
  {
    id: "gamboa",
    name: "Praia da Gamboa",
    lat: 39.363803,
    lon: -9.372691,
    favourableWinds: ["S", "SW", "SE"],
    warning: {
      pt: "Zona mais abrigada junto à muralha de Peniche.",
      en: "More sheltered area next to the Peniche town wall.",
      fr: "Zone plus abritée près des remparts de Peniche.",
      es: "Zona más resguardada junto a la muralla de Peniche.",
    },
    exposure: 0.45,
    minLevel: "Iniciante",
  },
  {
    id: "porto-da-areia-norte",
    name: "Porto da Areia Norte",
    lat: 39.368796,
    lon: -9.377972,
    favourableWinds: ["S", "SE"],
    warning: {
      pt: "Rodeada de falésias e rochas; acesso exigente.",
      en: "Surrounded by cliffs and rocks; demanding access.",
      fr: "Entourée de falaises et de rochers ; accès difficile.",
      es: "Rodeada de acantilados y rocas; acceso exigente.",
    },
    bottom: "Rocha",
    exposure: 0.8,
    minLevel: "Intermédio",
  },
  {
    id: "porto-da-areia-sul",
    name: "Porto da Areia Sul",
    lat: 39.3545,
    lon: -9.392,
    favourableWinds: ["N", "NE"],
    warning: {
      pt: "Pequena enseada rochosa abrigada do vento Norte.",
      en: "Small rocky cove sheltered from the north wind.",
      fr: "Petite crique rocheuse abritée du vent du nord.",
      es: "Pequeña cala rocosa resguardada del viento norte.",
    },
    bottom: "Rocha",
    exposure: 0.5,
    minLevel: "Intermédio",
  },
  {
    id: "molhe-leste",
    name: "Praia do Molhe Leste",
    lat: 39.350077,
    lon: -9.367004,
    favourableWinds: ["N", "NW", "NE"],
    warning: {
      pt: "Onda tubular rápida junto ao molhe; recomendada a surfistas experientes.",
      en: "Fast, hollow wave next to the jetty; recommended for experienced surfers.",
      fr: "Vague tubulaire rapide près de la jetée ; recommandée aux surfeurs expérimentés.",
      es: "Ola tubular rápida junto al espigón; recomendada para surfistas con experiencia.",
    },
    exposure: 0.6,
    minLevel: "Avançado",
  },
  {
    id: "supertubos",
    name: "Supertubos / Medão Grande",
    lat: 39.3445,
    lon: -9.3645,
    favourableWinds: ["N", "NE", "E"],
    warning: {
      pt: "Ondas muito fortes e tubulares com rebentação pesada junto à areia (shorebreak); apenas para surfistas experientes.",
      en: "Very powerful, hollow waves with a heavy shorebreak close to the sand; experienced surfers only.",
      fr: "Vagues très puissantes et tubulaires avec un shorebreak violent près du sable ; réservé aux surfeurs expérimentés.",
      es: "Olas muy fuertes y tubulares con rompiente pesada junto a la arena (shorebreak); solo para surfistas con experiencia.",
    },
    bottom: "Areia",
    exposure: 0.9,
    minLevel: "Avançado",
  },
  {
    id: "consolacao",
    name: "Praia da Consolação",
    lat: 39.3255,
    lon: -9.3615,
    favourableWinds: ["N", "NE", "E"],
    warning: {
      pt: "Lado sul com lajes de rocha e ouriços; lado norte com areal extenso.",
      en: "South side with rock slabs and sea urchins; north side with a long sandy beach.",
      fr: "Côté sud avec des dalles rocheuses et des oursins ; côté nord avec une longue plage de sable.",
      es: "Lado sur con losas de roca y erizos; lado norte con un arenal extenso.",
    },
    bottom: "Areia e rocha",
    exposure: 0.7,
    minLevel: "Intermédio",
  },
  {
    id: "porto-batel",
    name: "Praia de Porto Batel",
    lat: 39.3165,
    lon: -9.3565,
    favourableWinds: ["E", "NE", "SE"],
    warning: {
      pt: "Baía rochosa abrigada, excelente refúgio quando o mar está gigante nos outros picos.",
      en: "Sheltered rocky bay, an excellent refuge when the sea is huge at the other spots.",
      fr: "Baie rocheuse abritée, excellent refuge quand la mer est énorme sur les autres spots.",
      es: "Bahía rocosa resguardada, excelente refugio cuando el mar está gigante en los otros picos.",
    },
    bottom: "Rocha",
    exposure: 0.4,
    minLevel: "Intermédio",
  },
];

export function getBeach(id: string): Beach | undefined {
  return BEACHES.find((b) => b.id === id);
}

export function directionsUrl(p: LatLon): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;
}
