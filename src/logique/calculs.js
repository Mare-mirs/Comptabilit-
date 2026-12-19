// calculs.js - TOUTES les règles de calcul du livre. Aucun affichage ici.
//
// Modèle (une seule vérité) :
//   • Deux comptes : CAISSE et BANQUE, chacun avec son solde initial (report).
//   • Chaque écriture porte deux mouvements signés (caisse, banque) dont la somme vaut
//     +montant (recette) ou -montant (dépense).
//   • Solde d'un compte  = solde initial + somme de ses mouvements.
//   • Solde total        = solde caisse + solde banque = report total + recettes - dépenses.
//   • Tous les calculs sont faits en centimes entiers : aucun écart d'arrondi possible.
import { TYPE_RECETTE } from '../config/constantes.js';
import { versCentimes, depuisCentimes } from './argent.js';
import { isoVersAffichage } from './dates.js';

const enUnites = (o) => ({
  caisse: depuisCentimes(o.caisse),
  banque: depuisCentimes(o.banque),
  total: depuisCentimes(o.caisse + o.banque),
});

export const calculerLivre = ({ ecritures, ouverture }) => {
  const ouvC = { caisse: versCentimes(ouverture?.caisse ?? 0), banque: versCentimes(ouverture?.banque ?? 0) };
  let soldeCaisse = ouvC.caisse;
  let soldeBanque = ouvC.banque;
  let recettes = 0;
  let depenses = 0;
  const entrees = { caisse: 0, banque: 0 };
  const sorties = { caisse: 0, banque: 0 };
  const anomalies = [];
  let premiereCaisseNegative = null;

  const lignes = ecritures.map((e) => {
    const montant = versCentimes(e.montant);
    const sens = e.type_op === TYPE_RECETTE ? 1 : -1;
    const mvtCaisse = versCentimes(e.caisse || 0);
    const mvtBanque = versCentimes(e.banque || 0);
    const coherent = montant > 0 && mvtCaisse + mvtBanque === sens * montant;

    if (sens === 1) recettes += montant; else depenses += montant;
    if (mvtCaisse >= 0) entrees.caisse += mvtCaisse; else sorties.caisse -= mvtCaisse;
    if (mvtBanque >= 0) entrees.banque += mvtBanque; else sorties.banque -= mvtBanque;
    soldeCaisse += mvtCaisse;
    soldeBanque += mvtBanque;

    const ligne = {
      ...e,
      montant: depuisCentimes(montant),
      sens,
      mouvementCaisse: depuisCentimes(mvtCaisse),
      mouvementBanque: depuisCentimes(mvtBanque),
      soldeCaisse: depuisCentimes(soldeCaisse),
      soldeBanque: depuisCentimes(soldeBanque),
      soldeTotal: depuisCentimes(soldeCaisse + soldeBanque),
      coherent,
    };
    if (!coherent) anomalies.push(ligne);
    if (soldeCaisse < 0 && !premiereCaisseNegative) premiereCaisseNegative = ligne;
    return ligne;
  });

  const clotC = { caisse: soldeCaisse, banque: soldeBanque };
  const totalOuv = ouvC.caisse + ouvC.banque;
  const totalClot = clotC.caisse + clotC.banque;
  const ecart = (totalClot - totalOuv) - (recettes - depenses); // doit valoir 0

  return {
    lignes,
    ouverture: enUnites(ouvC),
    cloture: enUnites(clotC),
    entrees: enUnites(entrees),
    sorties: enUnites(sorties),
    recettes: depuisCentimes(recettes),
    depenses: depuisCentimes(depenses),
    reste: depuisCentimes(recettes - depenses),
    controle: {
      ok: anomalies.length === 0 && ecart === 0,
      ecart: depuisCentimes(ecart),
      anomalies,
      premiereCaisseNegative,
    },
  };
};

// Messages lisibles pour l'écran et les exports. Liste vide = tout est cohérent.
export const decrireControle = (controle) => {
  const messages = [];
  if (controle.anomalies.length > 0) {
    const n = controle.anomalies.length;
    messages.push({
      niveau: 'erreur',
      texte: `${n} écriture${n > 1 ? 's' : ''} dont la ventilation caisse/banque ne correspond pas au montant. Ouvrez-la${n > 1 ? '-les' : ''} et enregistrez à nouveau.`,
    });
  }
  if (controle.premiereCaisseNegative) {
    messages.push({
      niveau: 'alerte',
      texte: `La caisse devient négative le ${isoVersAffichage(controle.premiereCaisseNegative.date)} : vérifiez la ventilation ou le report.`,
    });
  }
  return messages;
};
