/**
 * Uniform DGT aerial crops for the beach detail card and list thumbnail.
 * Source: Direção-Geral do Território (DGT), Ortofotos 2025, CC BY 4.0;
 * cropped and resized.
 * Each SVG embeds the identical WebP crop as a data URI so the set can be
 * published through the text-only GitHub snapshot connector. The visible
 * credit lives in the sheet messages.
 */
export const BEACH_AERIAL_IMAGES = {
  belgas: "/beaches/belgas.svg",
  "pico-da-mota": "/beaches/pico-da-mota.svg",
  almagreira: "/beaches/almagreira.svg",
  "baleal-norte": "/beaches/baleal-norte.svg",
  lagido: "/beaches/lagido.svg",
  prainha: "/beaches/prainha.svg",
  "cantinho-da-baia": "/beaches/cantinho-da-baia.svg",
  "meio-da-baia": "/beaches/meio-da-baia.svg",
  "cova-da-alfarroba": "/beaches/cova-da-alfarroba.svg",
  gamboa: "/beaches/gamboa.svg",
  "porto-da-areia-norte": "/beaches/porto-da-areia-norte.svg",
  "porto-da-areia-sul": "/beaches/porto-da-areia-sul.svg",
  "molhe-leste": "/beaches/molhe-leste.svg",
  supertubos: "/beaches/supertubos.svg",
  consolacao: "/beaches/consolacao.svg",
  "porto-batel": "/beaches/porto-batel.svg",
} as const;

export type BeachAerialImageId = keyof typeof BEACH_AERIAL_IMAGES;

export function beachAerialImage(id: string): string | undefined {
  return BEACH_AERIAL_IMAGES[id as BeachAerialImageId];
}
