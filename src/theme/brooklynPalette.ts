export const BROOKLYN_PALETTE = {
  // Primary required palette
  warmSepia: '#C49A6C',
  warmSepiaDeep: '#7A5438',
  warmSepiaSoft: '#DEC39E',
  dustyRose: '#D8A7B1',
  dustyRoseMuted: '#A77480',
  dustyRoseGlow: '#ECC9D0',
  fadedTeal: '#4A6B6F',
  fadedTealDeep: '#2A4044',
  fadedTealMist: '#6F8F93',
  creamyOffWhite: '#F5EFE6',
  agedPaper: '#EAE0D0',
  deepCharcoal: '#1E1E24',
  obsidianNoir: '#111116',

  // Golden hour & projector accent tones
  goldenHourAmber: '#E8A856',
  goldenHourSun: '#F3CA86',
  brickRust: '#6D3E3A',
  brickShadow: '#3D2323',
  windowGlow: '#F2C179',
} as const;

export const BROOKLYN_FONTS = {
  displaySerif: "'Playfair Display', 'Cormorant Garamond', Georgia, serif",
  editorialSerif: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
  typewriter: "'Courier Prime', 'Courier New', monospace",
  uiSans: "'DM Sans', system-ui, -apple-system, sans-serif",
} as const;

export type BrooklynPalette = typeof BROOKLYN_PALETTE;
