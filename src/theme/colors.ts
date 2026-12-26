export const colors = {
  background: '#070b1a',
  surface: '#0f1630',
  surfaceAlt: '#172043',
  border: '#24305c',
  text: '#eef2ff',
  textMuted: '#9aa6d1',
  primary: '#22d3ee',
  primarySoft: '#0b3442',
  onPrimary: '#03161c',
  accent: '#fb923c',
  success: '#34d399',
  successSoft: '#0f3b30',
  danger: '#fb7185',
  dangerSoft: '#451a2b',
  headerBackground: '#0a0f24',
} as const

export type Palette = typeof colors
