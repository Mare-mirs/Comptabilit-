// exportCommun.js - Petits outils partagés par les exports HTML / Word / PDF / CSV.
import { MOIS } from '../config/textes.js';

export const echapperHtml = (valeur) =>
  String(valeur ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const titreBilan = (annee, mois) => `BILAN ${MOIS[mois - 1].toUpperCase()} ${annee}`;

// Nom de fichier sûr, sans accent : "Bilan_Decembre_2026.pdf"
export const nomFichier = (annee, mois, extension) => {
  const nom = MOIS[mois - 1].normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return `Bilan_${nom}_${annee}.${extension}`;
};
