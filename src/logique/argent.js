// argent.js - Montants SANS erreur d'arrondi : on calcule en CENTIMES (entiers), jamais en décimaux.
import { MONTANT_MAX_CENTIMES } from '../config/constantes.js';

// Nombre (en unités, ex. 1234.5) -> entier de centimes (123450)
export const versCentimes = (valeur) => Math.round(Number(valeur) * 100);
// Entier de centimes -> nombre en unités
export const depuisCentimes = (centimes) => centimes / 100;

// Lit un montant saisi par l'utilisateur ("15 000", "1500,50", "1500.5") et renvoie des centimes,
// ou null si invalide. Calcul sur le texte : aucune erreur de virgule flottante.
export const lireMontantEnCentimes = (texte, { negatifAutorise = false, videEgalZero = false } = {}) => {
  let t = String(texte ?? '').replace(/[\s\u00A0\u202F]/g, '').replace(',', '.');
  if (t === '') return videEgalZero ? 0 : null;
  let signe = 1;
  if (t.startsWith('-')) {
    if (!negatifAutorise) return null;
    signe = -1;
    t = t.slice(1);
  }
  const m = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(t);
  if (!m) return null;
  const entier = parseInt(m[1], 10);
  const decimales = m[2] ? parseInt(m[2].padEnd(2, '0'), 10) : 0;
  const centimes = entier * 100 + decimales;
  if (centimes > MONTANT_MAX_CENTIMES) return null;
  return signe * centimes;
};

const grouperMilliers = (entier) => String(entier).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');

// 1234.5 -> "1 234,50"   |   15000 -> "15 000"   |   -300 -> "-300"
export const formaterMontant = (valeur) => {
  if (valeur === null || valeur === undefined || valeur === '') return '';
  const c = versCentimes(valeur);
  if (isNaN(c)) return String(valeur);
  const abs = Math.abs(c);
  const entier = Math.floor(abs / 100);
  const dec = abs % 100;
  const texte = grouperMilliers(entier) + (dec ? ',' + String(dec).padStart(2, '0') : '');
  return (c < 0 ? '-' : '') + texte;
};

// Même chose avec toujours un signe : "+1 500" / "-300" (0 reste "0")
export const formaterMontantSigne = (valeur) => {
  const c = versCentimes(valeur);
  if (isNaN(c)) return '';
  return (c > 0 ? '+' : '') + formaterMontant(valeur);
};

// Pour les fichiers CSV : "1234,50" (virgule décimale, pas de séparateur de milliers)
export const formaterMontantCsv = (valeur) => {
  const c = versCentimes(valeur);
  if (isNaN(c)) return '';
  const abs = Math.abs(c);
  return (c < 0 ? '-' : '') + Math.floor(abs / 100) + ',' + String(abs % 100).padStart(2, '0');
};

// Centimes -> texte à remettre dans un champ de saisie : 20000 -> "200"   |   20050 -> "200,50"
export const centimesVersSaisie = (centimes) => {
  const abs = Math.abs(centimes);
  const dec = abs % 100;
  return (centimes < 0 ? '-' : '') + Math.floor(abs / 100) + (dec ? ',' + String(dec).padStart(2, '0') : '');
};
