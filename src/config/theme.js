// theme.js - Couleurs, espacements, rayons et typographie. Pour changer l'apparence, c'est ici.

export const colors = {
  bg: '#0b1020',
  surface: '#131a2e',
  surfaceAlt: '#182039',
  surfaceHaute: '#1f2848',
  border: '#252f4d',
  borderLight: '#35416b',

  text: '#f1f4ff',
  textMuted: '#9aa6c7',
  textFaint: '#5f6c92',

  accent: '#7c8cff',
  accentFort: '#5b6cf5',
  accentSoft: 'rgba(124,140,255,0.14)',

  recette: '#34d399',
  recetteSoft: 'rgba(52,211,153,0.12)',
  depense: '#fb7185',
  depenseSoft: 'rgba(251,113,133,0.12)',

  caisse: '#fbbf24',
  caisseSoft: 'rgba(251,191,36,0.12)',
  banque: '#60a5fa',
  banqueSoft: 'rgba(96,165,250,0.12)',

  alerte: '#fbbf24',
  alerteSoft: 'rgba(251,191,36,0.12)',

  overlay: 'rgba(3,6,16,0.74)',
  blanc: '#ffffff',
  noir: '#000000',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, full: 999 };

// Chiffres alignés (tous les montants)
export const chiffres = { fontVariant: ['tabular-nums'] };

export const typo = {
  titre: { fontSize: 20, fontWeight: '800', color: colors.text },
  sousTitre: { fontSize: 15, fontWeight: '700', color: colors.text },
  corps: { fontSize: 14, color: colors.text },
  petit: { fontSize: 12, color: colors.textMuted },
  etiquette: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: colors.textMuted },
};
