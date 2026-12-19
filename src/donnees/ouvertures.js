// ouvertures.js - Soldes initiaux (report) d'un mois : lit la base et applique logique/report.js.
import { cleMois } from '../logique/dates';
import { ouvertureDuMois } from '../logique/report';
import { depuisCentimes } from '../logique/argent';
import { lireAncres, lireTotauxParMois, definirAncre, supprimerAncre } from './baseDeDonnees';

// -> { caisse, banque, manuel } en unités (manuel = saisi à la main, sinon reporté automatiquement)
export const chargerOuverture = async (annee, mois) => {
  const [ancres, totaux] = await Promise.all([lireAncres(), lireTotauxParMois()]);
  const o = ouvertureDuMois(cleMois(annee, mois), ancres, totaux);
  return { caisse: depuisCentimes(o.caisse), banque: depuisCentimes(o.banque), manuel: o.manuel };
};

export const definirOuverture = (annee, mois, caisseCentimes, banqueCentimes) =>
  definirAncre(cleMois(annee, mois), caisseCentimes, banqueCentimes);

export const retablirReportAutomatique = (annee, mois) => supprimerAncre(cleMois(annee, mois));
