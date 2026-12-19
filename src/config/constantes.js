// constantes.js - Valeurs fixes de l'application (aucune logique ici).

export const NOM_BASE = 'ledger.db'; // même fichier qu'avant : les écritures existantes sont conservées
export const DEVISE = 'FCFA';

// Types d'opération (valeurs enregistrées en base : ne pas les changer)
export const TYPE_RECETTE = 'Recette';
export const TYPE_DEPENSE = 'Dépense';

// Ventilation d'une écriture (utilisée seulement à la saisie)
export const VENTILATION_CAISSE = 'caisse';
export const VENTILATION_BANQUE = 'banque';
export const VENTILATION_PARTAGE = 'partage';

// Bornes
export const ANNEE_MIN = 1960;
export const ANNEE_MAX = 2100;
export const MONTANT_MAX_CENTIMES = 99999999999999; // 999 999 999 999,99
export const LONGUEUR_MAX_LIBELLE = 120;
export const LONGUEUR_MAX_CHAMP = 40;
