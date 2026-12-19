// recherche.js - Filtre les lignes du mois (libellé, n° de pièce, référence), sans tenir compte
// des accents ni des majuscules. Les soldes affichés restent ceux du mois complet.

const normaliser = (s) => {
  const t = String(s ?? '');
  return (typeof t.normalize === 'function' ? t.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : t).toLowerCase();
};

export const filtrerLignes = (lignes, texte) => {
  const t = normaliser(texte).trim();
  if (!t) return lignes;
  return lignes.filter((l) => normaliser(`${l.libelle} ${l.numero} ${l.reference}`).includes(t));
};
