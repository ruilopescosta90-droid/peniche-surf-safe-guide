import type { BathState, Rating } from "@/lib/surf";

/**
 * Map pins stay compact at the opening zoom so the Peniche/Baleal cluster does
 * not cover the map. The full verdict word appears only for the selected beach
 * or once the visitor has zoomed close enough for labels to separate.
 */
export const EXPANDED_PIN_ZOOM = 14;

export function isPinExpanded(zoom: number, selected: boolean): boolean {
  return selected || zoom >= EXPANDED_PIN_ZOOM;
}

/**
 * State glyphs are distinct without relying on colour alone. A check mark is
 * reserved for the favourable state; dangerous/avoid states never use it.
 */
export function surfPinGlyph(rating: Rating | null | undefined): string {
  switch (rating) {
    case "Ideal":
      return "✓";
    case "Médio":
      return "◐";
    case "Difícil":
      return "✕";
    case "Evitar":
      return "⊘";
    case "Fraco":
      return "↓";
    case "Sem onda":
      return "—";
    default:
      return "—";
  }
}

export function bathPinGlyph(state: BathState | null | undefined): string {
  switch (state) {
    case "good":
      return "✓";
    case "caution":
      return "!";
    case "avoid":
      return "⊘";
    case "danger":
      return "✕";
    default:
      return "—";
  }
}
