// nombreEnLettres.js - Montant en toutes lettres, orthographe française correcte.
// Règles gérées : vingt et un, soixante et onze, quatre-vingts / quatre-vingt-un, cent / cents,
// "deux cent mille" (mille invariable), "deux cents millions", "un million de francs".
import { versCentimes } from './argent.js';

const UNITES = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const DIZAINES = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };

// De 1 à 99. `accorder` : le mot final peut-il prendre un "s" (quatre-vingts) ?
const moinsDeCent = (n, accorder) => {
  if (n < 20) return UNITES[n];
  const d = Math.floor(n / 10);
  const u = n % 10;
  if (d <= 6) {
    if (u === 0) return DIZAINES[d];
    if (u === 1) return `${DIZAINES[d]} et un`;
    return `${DIZAINES[d]}-${UNITES[u]}`;
  }
  if (d === 7) return u === 1 ? 'soixante et onze' : `soixante-${UNITES[10 + u]}`;
  if (d === 8) return u === 0 ? (accorder ? 'quatre-vingts' : 'quatre-vingt') : `quatre-vingt-${UNITES[u]}`;
  return `quatre-vingt-${UNITES[10 + u]}`;
};

// De 1 à 999
const moinsDeMille = (n, accorder) => {
  const c = Math.floor(n / 100);
  const r = n % 100;
  const morceaux = [];
  if (c === 1) morceaux.push('cent');
  else if (c > 1) morceaux.push(`${UNITES[c]} cent${r === 0 && accorder ? 's' : ''}`);
  if (r > 0) morceaux.push(moinsDeCent(r, accorder));
  return morceaux.join(' ');
};

// Entier de 0 à 999 999 999 999
export const entierEnLettres = (n) => {
  if (n === 0) return 'zéro';
  const morceaux = [];
  let reste = n;
  for (const [valeur, nom] of [[1e9, 'milliard'], [1e6, 'million']]) {
    const q = Math.floor(reste / valeur);
    reste %= valeur;
    if (q > 0) morceaux.push(`${moinsDeMille(q, true)} ${nom}${q > 1 ? 's' : ''}`);
  }
  const milliers = Math.floor(reste / 1000);
  reste %= 1000;
  if (milliers === 1) morceaux.push('mille');
  else if (milliers > 1) morceaux.push(`${moinsDeMille(milliers, false)} mille`);
  if (reste > 0) morceaux.push(moinsDeMille(reste, true));
  return morceaux.join(' ');
};

export const nombreEnLettres = (montant) => {
  const c = Math.abs(versCentimes(montant));
  if (isNaN(c)) return '';
  const entier = Math.floor(c / 100);
  const centimes = c % 100;

  let texte = entierEnLettres(entier);
  if (entier > 0 && entier % 1000000 === 0) texte += ' de'; // "un million de francs"
  texte += entier > 1 ? ' francs CFA' : ' franc CFA';
  if (centimes > 0) texte += ` et ${entierEnLettres(centimes)} centime${centimes > 1 ? 's' : ''}`;
  if (versCentimes(montant) < 0) texte = 'moins ' + texte;
  return texte.charAt(0).toUpperCase() + texte.slice(1);
};
