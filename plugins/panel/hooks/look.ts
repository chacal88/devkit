// The mock's palette (coordination-panels D-3): one home for the colours the panels draw. Pure.

/** The mock's colours (`mock/Main.dc.html`, light mode): the tints behind text carry their own ink so a dark theme stays readable. */
export const MOCK = {
  ink: '#1A1A19',
  body: '#3D3B37',
  dim: '#6B6965',
  accent: '#B0502C',
  done: '#2F7D4F',
  amber: '#A16207',
  pending: '#A8A49C',
  nowBg: '#F6F5F2',
  stepBg: '#FBF1EC',
  warnBg: '#FBF4E6',
  warnInk: '#7A4D05',
  chipBg: '#F2F1ED',
  chipOn: '#1A1A19',
  white: '#FFFFFF',
  rule: '#E7E5E0',
} as const
