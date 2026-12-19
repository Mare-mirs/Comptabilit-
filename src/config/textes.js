// textes.js - Textes réutilisés (mois, messages). Aucun calcul ici.

export const MOIS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];
export const MOIS_COURTS = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];

export const TEXTES = {
  appNom: 'COMPTA',
  chargement: 'Ouverture de la base de données…',
  erreurs: {
    date: 'Date invalide (jj/mm/aaaa)',
    libelle: 'Le libellé est obligatoire',
    montant: 'Montant invalide (ex. 15000 ou 1500,50)',
    montantTropGrand: 'Montant trop élevé',
    partCaisse: 'Part en caisse invalide',
    partCaisseBornes: 'La part en caisse doit être comprise entre 0 et le montant (exclus)',
    soldeInvalide: 'Montant invalide',
  },
};
