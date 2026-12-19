// exportCsv.js - CSV pour Excel / LibreOffice / Google Sheets.
// Séparateur ";", virgule décimale, UTF-8 avec BOM (accents corrects dans Excel),
// montants en vrais nombres (calculables), texte protégé contre l'injection de formules.
import { formaterMontantCsv } from './argent.js';
import { isoVersAffichage, plageDuMois, dateLongue } from './dates.js';
import { titreBilan } from './exportCommun.js';

const texte = (valeur) => {
  let t = String(valeur ?? '');
  if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; // une cellule ne doit jamais commencer une formule
  return `"${t.replace(/"/g, '""')}"`;
};
const nb = (valeur) => formaterMontantCsv(valeur);

export const genererCsv = ({ calcul, annee, mois, etabliLe = new Date() }) => {
  const { debut, fin } = plageDuMois(annee, mois);
  const { ouverture, cloture, entrees, sorties, lignes } = calcul;
  const l = [];

  l.push([texte(titreBilan(annee, mois))]);
  l.push([texte('Période'), texte(`du ${isoVersAffichage(debut)} au ${isoVersAffichage(fin)}`)]);
  l.push([texte('Établi le'), texte(dateLongue(etabliLe))]);
  l.push([]);
  l.push([texte('SYNTHÈSE'), texte('Caisse'), texte('Banque'), texte('Total')]);
  l.push([texte('Solde initial (report)'), nb(ouverture.caisse), nb(ouverture.banque), nb(ouverture.total)]);
  l.push([texte('Recettes (+)'), nb(entrees.caisse), nb(entrees.banque), nb(entrees.total)]);
  l.push([texte('Dépenses (-)'), nb(sorties.caisse), nb(sorties.banque), nb(sorties.total)]);
  l.push([texte('Solde final'), nb(cloture.caisse), nb(cloture.banque), nb(cloture.total)]);
  l.push([]);
  l.push(['Date', 'N° pièce', 'Libellé', 'Référence', 'Type', 'Recettes', 'Dépenses', 'Mouvement caisse', 'Mouvement banque', 'Solde caisse', 'Solde banque', 'Solde total'].map(texte));
  l.push([texte(isoVersAffichage(debut)), '', texte('Report (solde initial)'), '', '', '', '', '', '', nb(ouverture.caisse), nb(ouverture.banque), nb(ouverture.total)]);
  for (const x of lignes) {
    l.push([
      texte(isoVersAffichage(x.date)), texte(x.numero), texte(x.libelle), texte(x.reference), texte(x.type_op),
      x.sens === 1 ? nb(x.montant) : '', x.sens === -1 ? nb(x.montant) : '',
      nb(x.mouvementCaisse), nb(x.mouvementBanque), nb(x.soldeCaisse), nb(x.soldeBanque), nb(x.soldeTotal),
    ]);
  }
  l.push([texte('TOTAUX'), '', '', '', '', nb(calcul.recettes), nb(calcul.depenses), '', '', nb(cloture.caisse), nb(cloture.banque), nb(cloture.total)]);

  return '\uFEFF' + l.map((c) => c.join(';')).join('\r\n') + '\r\n';
};
