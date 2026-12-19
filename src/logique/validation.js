// validation.js - Règles de saisie. Renvoie { erreurs, valeurs } :
//   erreurs = {} et valeurs = données prêtes à enregistrer, OU erreurs remplies et valeurs = null.
import {
  VENTILATION_PARTAGE, LONGUEUR_MAX_LIBELLE, LONGUEUR_MAX_CHAMP,
} from '../config/constantes.js';
import { TEXTES } from '../config/textes.js';
import { lireMontantEnCentimes } from './argent.js';
import { lireDate } from './dates.js';
import { repartirMontant } from './ventilation.js';
import { depuisCentimes } from './argent.js';

export const validerSaisieEcriture = (form) => {
  const erreurs = {};

  const date = lireDate(form.date);
  if (!date) erreurs.date = TEXTES.erreurs.date;

  const libelle = String(form.libelle ?? '').trim();
  if (!libelle) erreurs.libelle = TEXTES.erreurs.libelle;
  else if (libelle.length > LONGUEUR_MAX_LIBELLE) erreurs.libelle = `Libellé trop long (${LONGUEUR_MAX_LIBELLE} caractères maximum)`;

  const numero = String(form.numero ?? '').trim();
  const reference = String(form.reference ?? '').trim();
  if (numero.length > LONGUEUR_MAX_CHAMP) erreurs.numero = 'Trop long';
  if (reference.length > LONGUEUR_MAX_CHAMP) erreurs.reference = 'Trop long';

  const montant = lireMontantEnCentimes(form.montant);
  if (montant === null || montant <= 0) erreurs.montant = TEXTES.erreurs.montant;

  let partCaisse = 0;
  if (form.ventilation === VENTILATION_PARTAGE) {
    partCaisse = lireMontantEnCentimes(form.partCaisse);
    if (partCaisse === null) erreurs.partCaisse = TEXTES.erreurs.partCaisse;
    else if (montant !== null && montant > 0 && (partCaisse <= 0 || partCaisse >= montant)) {
      erreurs.partCaisse = TEXTES.erreurs.partCaisseBornes;
    }
  }

  if (Object.keys(erreurs).length > 0) return { erreurs, valeurs: null };

  const { caisse, banque } = repartirMontant({
    typeOp: form.typeOp,
    montantCentimes: montant,
    ventilation: form.ventilation,
    partCaisseCentimes: partCaisse,
  });
  return {
    erreurs: {},
    valeurs: {
      dateIso: date.iso,
      numero,
      libelle,
      reference,
      typeOp: form.typeOp,
      montant: depuisCentimes(montant),
      caisse: depuisCentimes(caisse),
      banque: depuisCentimes(banque),
    },
  };
};

// Soldes initiaux saisis à la main (un champ vide vaut 0 ; le négatif est permis)
export const validerOuverture = ({ caisse, banque }) => {
  const erreurs = {};
  const options = { negatifAutorise: true, videEgalZero: true };
  const c = lireMontantEnCentimes(caisse, options);
  const b = lireMontantEnCentimes(banque, options);
  if (c === null) erreurs.caisse = TEXTES.erreurs.soldeInvalide;
  if (b === null) erreurs.banque = TEXTES.erreurs.soldeInvalide;
  if (Object.keys(erreurs).length > 0) return { erreurs, valeurs: null };
  return { erreurs: {}, valeurs: { caisse: c, banque: b } }; // en centimes
};
