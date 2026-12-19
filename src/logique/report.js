// report.js - Report d'un mois sur l'autre. Règle : le solde initial d'un mois est TOUJOURS
//   1) le solde que l'utilisateur a saisi pour ce mois (ancre manuelle), sinon
//   2) le solde de CLÔTURE du mois précédent, calculé à partir des écritures réelles.
// Il n'est jamais "figé" : modifier une écriture d'un ancien mois met tous les mois suivants à jour.
//
// Entrées (tout en centimes) :
//   cle    "2026-12"
//   ancres { "2026-01": { caisse, banque }, ... }   soldes initiaux saisis à la main
//   totaux { "2026-01": { caisse, banque }, ... }   somme des mouvements de chaque mois
import { cleSuivante } from './dates.js';

export const ouvertureDuMois = (cle, ancres, totaux) => {
  if (ancres[cle]) return { caisse: ancres[cle].caisse, banque: ancres[cle].banque, manuel: true };

  const ancresAvant = Object.keys(ancres).filter((k) => k < cle).sort();
  const mouvementsAvant = Object.keys(totaux).filter((k) => k < cle).sort();

  let depart;
  let caisse = 0;
  let banque = 0;
  if (ancresAvant.length > 0) {
    depart = ancresAvant[ancresAvant.length - 1];
    caisse = ancres[depart].caisse;
    banque = ancres[depart].banque;
  } else if (mouvementsAvant.length > 0) {
    depart = mouvementsAvant[0];
  } else {
    return { caisse: 0, banque: 0, manuel: false };
  }

  for (let k = depart; k < cle; k = cleSuivante(k)) {
    if (totaux[k]) { caisse += totaux[k].caisse; banque += totaux[k].banque; }
  }
  return { caisse, banque, manuel: false };
};
