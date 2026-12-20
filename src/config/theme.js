// theme.js - Couleurs (mode clair et sombre), espacements, rayons. Pour changer l'apparence, c'est ici.
// Les composants ne lisent jamais de couleur « en dur » : ils reçoivent `c` par useTheme()/useStyles().

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, full: 999 };

// Chiffres alignés (tous les montants)
export const chiffres = { fontVariant: ['tabular-nums'] };

// Couleurs principales au choix (réglages). `clair` sert de fond (texte blanc dessus), `sombre` de texte sur fond sombre.
export const ACCENTS = [
  { id: 'violet', nom: 'Violet', clair: '#7c3aed', sombre: '#a78bfa' },
  { id: 'bleu', nom: 'Bleu', clair: '#2563eb', sombre: '#60a5fa' },
  { id: 'vert', nom: 'Vert', clair: '#059669', sombre: '#34d399' },
  { id: 'orange', nom: 'Orange', clair: '#ea580c', sombre: '#fb923c' },
  { id: 'rose', nom: 'Rose', clair: '#db2777', sombre: '#f472b6' },
];

const CLAIR = {
  bg: '#f2f4fa', surface: '#ffffff', surfaceAlt: '#eef1f9',
  border: '#dfe4f0', borderLight: '#c7cfe3',
  text: '#12182b', textMuted: '#53607f', textFaint: '#7d88a6',
  recette: '#059669', depense: '#e11d48', caisse: '#b45309', banque: '#2563eb', alerte: '#b45309',
  overlay: 'rgba(15,20,40,0.5)',
  ongletEcritures: '#2563eb', ongletBilan: '#ea580c', ongletReglages: '#059669',
};

const SOMBRE = {
  bg: '#0b1020', surface: '#131a2e', surfaceAlt: '#1a2340',
  border: '#252f4d', borderLight: '#35416b',
  text: '#f1f4ff', textMuted: '#a3aed0', textFaint: '#7480a8',
  recette: '#34d399', depense: '#fb7185', caisse: '#fbbf24', banque: '#60a5fa', alerte: '#fbbf24',
  overlay: 'rgba(3,6,16,0.74)',
  ongletEcritures: '#60a5fa', ongletBilan: '#fb923c', ongletReglages: '#34d399',
};

// Fonds vifs des cartes (texte blanc dessus, identiques en clair et en sombre)
const FONDS_VIFS = {
  fondCaisse: '#d97706', fondBanque: '#2563eb', fondRecette: '#059669', fondDepense: '#e11d48',
  blanc: '#ffffff', noir: '#000000',
};

export const creerCouleurs = (sombre, accentId) => {
  const a = ACCENTS.find((x) => x.id === accentId) || ACCENTS[0];
  const base = sombre ? SOMBRE : CLAIR;
  const accent = sombre ? a.sombre : a.clair;
  return {
    ...base,
    ...FONDS_VIFS,
    sombre,
    accent,                       // texte / liens / contours
    accentFond: a.clair,          // fonds pleins (boutons, en-tête) : texte blanc dessus
    accentSoft: `${accent}26`,    // fond léger teinté
    ongletAccueil: accent,
    recetteSoft: `${base.recette}22`,
    depenseSoft: `${base.depense}22`,
    caisseSoft: `${base.caisse}22`,
    banqueSoft: `${base.banque}22`,
    alerteSoft: `${base.alerte}22`,
  };
};
