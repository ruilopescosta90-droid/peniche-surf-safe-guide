import type { BeachProfile, Bottom } from "./surf";

export interface Beach extends BeachProfile {
  id: string;
  name: string;
  area: string;
  bottom: Bottom;
  summary: string;
  description: string;
  cautions: string[];
  schoolId: string;
}

export const BEACHES: Beach[] = [
  {
    id: "supertubos",
    name: "Supertubos",
    area: "Sul de Peniche",
    bottom: "Areia",
    idealWindDeg: 0,
    exposure: 0.9,
    minLevel: "Intermédio",
    summary: "Tubos rápidos e potentes sobre areia.",
    description:
      "A onda mais famosa de Peniche. Quebra com muita força perto da areia e forma tubos rápidos. Funciona melhor com vento de Norte.",
    cautions: [
      "Onda pesada que quebra em pouca água.",
      "Correntes fortes junto aos picos principais.",
      "Muita gente na água nos dias bons. Respeita as prioridades.",
    ],
    schoolId: "supertubos-surf-academy",
  },
  {
    id: "cantinho-da-baia",
    name: "Cantinho da Baía",
    area: "Baleal",
    bottom: "Areia",
    idealWindDeg: 180,
    exposure: 0.5,
    minLevel: "Iniciante",
    summary: "Ondas suaves, ótima para aprender.",
    description:
      "Praia abrigada na baía, com ondas mais pequenas e fundo de areia. É onde muita gente apanha a primeira onda. Funciona melhor com vento de Sul.",
    cautions: [
      "Muitas escolas e pranchas na água. Mantém distância.",
      "Agueiros junto às rochas do canto da praia.",
    ],
    schoolId: "mare-viva",
  },
  {
    id: "lagido",
    name: "Lagido",
    area: "Baleal, lado norte",
    bottom: "Areia e rocha",
    idealWindDeg: 180,
    exposure: 0.9,
    minLevel: "Intermédio",
    summary: "Esquerda consistente virada a norte.",
    description:
      "Praia virada a norte que apanha quase toda a ondulação. Tem uma esquerda longa sobre laje e picos sobre areia. Funciona melhor com vento de Sul.",
    cautions: [
      "Laje de rocha no pico principal. Atenção na maré vazia.",
      "Corrente forte para sair quando o mar cresce.",
    ],
    schoolId: "mare-viva",
  },
  {
    id: "molhe-leste",
    name: "Molhe Leste",
    area: "Junto ao porto de Peniche",
    bottom: "Areia",
    idealWindDeg: 0,
    exposure: 0.6,
    minLevel: "Iniciante",
    summary: "Direita abrigada junto ao molhe.",
    description:
      "Direita que quebra encostada ao molhe do porto, abrigada do vento de Norte. Boa opção quando Supertubos está grande demais.",
    cautions: [
      "Corrente junto ao molhe. Não te aproximes das pedras.",
      "Pico pequeno, fica cheio depressa.",
    ],
    schoolId: "supertubos-surf-academy",
  },
  {
    id: "consolacao",
    name: "Consolação",
    area: "Sul de Peniche",
    bottom: "Rocha",
    idealWindDeg: 0,
    exposure: 0.7,
    minLevel: "Intermédio",
    summary: "Direita longa sobre rocha junto ao forte.",
    description:
      "Onda de ponta que quebra sobre rocha junto ao forte, com praia de areia mais a sul. Fica protegida do vento de Norte.",
    cautions: [
      "Fundo de rocha com ouriços. Usa botas se puderes.",
      "Entrada e saída pelas rochas exigem atenção à maré.",
    ],
    schoolId: "supertubos-surf-academy",
  },
  {
    id: "porto-batel",
    name: "Porto Batel",
    area: "Sul da Consolação",
    bottom: "Areia e rocha",
    idealWindDeg: 90,
    exposure: 0.8,
    minLevel: "Intermédio",
    summary: "Praia tranquila, longe da confusão.",
    description:
      "Praia pequena e pouco movimentada, com fundo misto de areia e rocha. Funciona melhor com vento de Este, que sopra de terra.",
    cautions: [
      "Praia sem vigilância durante grande parte do ano.",
      "Rochas escondidas na maré cheia.",
    ],
    schoolId: "mare-viva",
  },
];

export function getBeach(id: string): Beach | undefined {
  return BEACHES.find((b) => b.id === id);
}
