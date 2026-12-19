// ventilation.js - Répartition d'une écriture entre Caisse et Banque.
// RÈGLE D'OR : caisse + banque = +montant (recette) ou -montant (dépense), TOUJOURS, au centime près.
import {
  TYPE_RECETTE, VENTILATION_CAISSE, VENTILATION_BANQUE, VENTILATION_PARTAGE,
} from '../config/constantes.js';
import { versCentimes, centimesVersSaisie } from './argent.js';

// Entrées et sorties en centimes (entiers). Renvoie des mouvements signés en centimes.
export const repartirMontant = ({ typeOp, montantCentimes, ventilation, partCaisseCentimes = 0 }) => {
  const sens = typeOp === TYPE_RECETTE ? 1 : -1;
  let caisse;
  let banque;
  if (ventilation === VENTILATION_CAISSE) {
    caisse = montantCentimes; banque = 0;
  } else if (ventilation === VENTILATION_BANQUE) {
    caisse = 0; banque = montantCentimes;
  } else {
    caisse = partCaisseCentimes; banque = montantCentimes - partCaisseCentimes;
  }
  return { caisse: (sens * caisse) || 0, banque: (sens * banque) || 0 }; // "|| 0" évite -0
};

// Opération inverse : retrouve la ventilation d'une écriture déjà enregistrée (pour la modifier).
export const ventilationDepuisEcriture = (ecriture) => {
  const caisse = Math.abs(versCentimes(ecriture.caisse || 0));
  const banque = Math.abs(versCentimes(ecriture.banque || 0));
  if (banque === 0) return { ventilation: VENTILATION_CAISSE, partCaisse: '' };
  if (caisse === 0) return { ventilation: VENTILATION_BANQUE, partCaisse: '' };
  return { ventilation: VENTILATION_PARTAGE, partCaisse: centimesVersSaisie(caisse) };
};
