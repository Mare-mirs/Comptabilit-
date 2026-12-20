// dates.js - Dates. Tout est en heure LOCALE (jamais UTC) et vérifié sur le calendrier réel.
import { ANNEE_MIN, ANNEE_MAX } from '../config/constantes.js';
import { MOIS } from '../config/textes.js';

const deux = (n) => String(n).padStart(2, '0');

export const dernierJourDuMois = (annee, mois) => new Date(annee, mois, 0).getDate();

export const dateExiste = (annee, mois, jour) =>
  Number.isInteger(annee) && Number.isInteger(mois) && Number.isInteger(jour) &&
  annee >= ANNEE_MIN && annee <= ANNEE_MAX &&
  mois >= 1 && mois <= 12 && jour >= 1 && jour <= dernierJourDuMois(annee, mois);

// "25/12/2026", "5/3/2026", "25-12-2026", "25.12.2026"  ->  { annee, mois, jour, iso } ou null
export const lireDate = (texte) => {
  const m = /^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/.exec(String(texte ?? '').trim());
  if (!m) return null;
  const jour = parseInt(m[1], 10), mois = parseInt(m[2], 10), annee = parseInt(m[3], 10);
  if (!dateExiste(annee, mois, jour)) return null;
  return { annee, mois, jour, iso: `${annee}-${deux(mois)}-${deux(jour)}` };
};

export const isoVersAffichage = (iso) => {
  const p = String(iso ?? '').split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : String(iso ?? '');
};

export const dateVersIso = (d) => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
export const aujourdhuiIso = () => dateVersIso(new Date());
export const aujourdhuiAffichage = () => isoVersAffichage(aujourdhuiIso());

// Clé de mois "2026-12" (comparable alphabétiquement)
export const cleMois = (annee, mois) => `${annee}-${deux(mois)}`;
export const lireCleMois = (cle) => ({ annee: parseInt(cle.slice(0, 4), 10), mois: parseInt(cle.slice(5, 7), 10) });

export const moisPrecedent = ({ annee, mois }) => (mois === 1 ? { annee: annee - 1, mois: 12 } : { annee, mois: mois - 1 });
export const moisSuivant = ({ annee, mois }) => (mois === 12 ? { annee: annee + 1, mois: 1 } : { annee, mois: mois + 1 });
export const cleSuivante = (cle) => { const { annee, mois } = moisSuivant(lireCleMois(cle)); return cleMois(annee, mois); };

// Premier et dernier jour du mois (ISO)
export const plageDuMois = (annee, mois) => ({
  debut: `${cleMois(annee, mois)}-01`,
  fin: `${cleMois(annee, mois)}-${deux(dernierJourDuMois(annee, mois))}`,
});

// "19 décembre 2026"
export const dateLongue = (date = new Date()) =>
  `${date.getDate()} ${MOIS[date.getMonth()].toLowerCase()} ${date.getFullYear()}`;

// Hier (pour le raccourci « Hier » du formulaire)
export const hierIso = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dateVersIso(d); };
export const hierAffichage = () => isoVersAffichage(hierIso());
