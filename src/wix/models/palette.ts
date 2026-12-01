// The Customize panel's colors (plans 12, 17): the same 16 for every zone. Garment color data like
// the presets' hexes in ProductModels, not UI styling, so it lives here rather than in global.css.
// Plan 17 replaced the sneaker palette (no design code was stored yet). Hexes start from the
// garments' own Wix colorways and are tuned by eye in the 3D view (RoomEnvironment lighting,
// neutral-shaded models) at the pilot.
// Order is order data (plan 13): a design code names a color by its index here (0-F), so never
// reorder, remove or recolor an entry. Append only, 16 at most; a 17th needs a new code format.
export interface PaletteColor {
  name: string;
  hex: string;
}

export const PALETTE: readonly PaletteColor[] = [
  { name: 'White', hex: '#F4F4F2' },
  { name: 'Ivory', hex: '#F3EDE1' },
  { name: 'Sand', hex: '#D8C7A6' },
  { name: 'Champagne', hex: '#E6D3B3' },
  { name: 'Blush', hex: '#E8B4B0' },
  { name: 'Terracotta', hex: '#C0603F' },
  { name: 'Wine', hex: '#6B1F33' },
  { name: 'Sunflower', hex: '#F2C14E' },
  { name: 'Sage', hex: '#9DB19A' },
  { name: 'Olive', hex: '#6B6B3A' },
  { name: 'Emerald', hex: '#1F5E4A' },
  { name: 'Sky Blue', hex: '#8EC5E8' },
  { name: 'Navy', hex: '#1F2A44' },
  { name: 'Lilac', hex: '#C9BBE8' },
  { name: 'Charcoal', hex: '#3A3D42' },
  { name: 'Black', hex: '#161616' },
];

/** The palette name for a hex, or null (an Original color that isn't in the palette). */
export function paletteName(hex: string | undefined): string | null {
  if (!hex) return null;
  const upper = hex.toUpperCase();
  return PALETTE.find((c) => c.hex === upper)?.name ?? null;
}
