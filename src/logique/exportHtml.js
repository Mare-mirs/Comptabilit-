// exportHtml.js - Document du bilan, prêt à imprimer (fond blanc, A4 paysage).
// Sert pour le PDF (expo-print) et pour Word (fichier .doc = HTML que Word sait ouvrir).
import { isoVersAffichage, plageDuMois, dateLongue } from './dates.js';
import { formaterMontant } from './argent.js';
import { nombreEnLettres } from './nombreEnLettres.js';
import { decrireControle } from './calculs.js';
import { DEVISE } from '../config/constantes.js';
import { MOIS } from '../config/textes.js';
import { echapperHtml as e, titreBilan } from './exportCommun.js';

const nb = (v) => formaterMontant(v);
const cls = (v) => (v < 0 ? ' neg' : '');
const cellule = (v, extra = '') => `<td class="n${cls(v)}${extra}">${nb(v)}</td>`;

const STYLE = `
  @page { size: A4 landscape; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 10pt; color: #111827; margin: 0; padding: 0; }
  .entete { border-bottom: 3px solid #1e3a8a; padding-bottom: 8px; margin-bottom: 14px; }
  .marque { font-size: 9pt; letter-spacing: 2px; color: #64748b; font-weight: bold; }
  h1 { font-size: 20pt; margin: 2px 0; color: #1e3a8a; }
  .periode { font-size: 10pt; color: #475569; }
  h2 { font-size: 11pt; margin: 16px 0 6px; color: #1e3a8a; text-transform: uppercase; letter-spacing: 1px; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 1px solid #cbd5e1; padding: 4px 6px; vertical-align: top; }
  th { background: #eef2ff; color: #1e3a8a; font-size: 8.5pt; text-align: left; }
  td.n, th.n { text-align: right; white-space: nowrap; }
  td.c { text-align: center; }
  .neg { color: #b91c1c; }
  .rec { color: #166534; }
  .dep { color: #b91c1c; }
  .gras td, .gras th { font-weight: bold; }
  .report td { background: #f1f5f9; font-style: italic; }
  .total td { background: #e0e7ff; font-weight: bold; border-top: 2px solid #1e3a8a; }
  .synthese { width: 62%; }
  .synthese td:first-child { width: 40%; }
  .arrete { margin-top: 14px; padding: 8px 10px; border: 1px solid #1e3a8a; background: #f8fafc; }
  .controle-ok { margin-top: 8px; color: #166534; font-size: 9pt; }
  .controle-ko { margin-top: 8px; color: #b91c1c; font-size: 9pt; font-weight: bold; }
  .signatures { margin-top: 28px; width: 100%; }
  .signatures td { border: none; width: 50%; padding-top: 4px; font-size: 9.5pt; }
  .ligne-sign { border-bottom: 1px solid #111827; height: 46px; margin-right: 30px; }
  .pied { margin-top: 16px; font-size: 8pt; color: #64748b; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
`;

const ventilationTexte = (x) => {
  if (x.mouvementCaisse !== 0 && x.mouvementBanque !== 0) return 'Caisse + Banque';
  if (x.mouvementBanque !== 0) return 'Banque';
  return 'Caisse';
};

export const genererHtml = ({ calcul, annee, mois, format = 'pdf', etabliLe = new Date() }) => {
  const { debut, fin } = plageDuMois(annee, mois);
  const { ouverture, cloture, entrees, sorties, lignes, controle } = calcul;
  const word = format === 'word';
  const alertes = decrireControle(controle);

  const lignesHtml = lignes.map((x) => `
    <tr>
      <td>${e(isoVersAffichage(x.date))}</td>
      <td>${e(x.numero)}</td>
      <td>${e(x.libelle)}</td>
      <td>${e(x.reference)}</td>
      <td>${ventilationTexte(x)}</td>
      <td class="n rec">${x.sens === 1 ? nb(x.montant) : ''}</td>
      <td class="n dep">${x.sens === -1 ? nb(x.montant) : ''}</td>
      ${cellule(x.soldeCaisse)}${cellule(x.soldeBanque)}${cellule(x.soldeTotal)}
    </tr>`).join('');

  const controleHtml = controle.ok
    ? '<div class="controle-ok">✔ Contrôle d\'équilibre : solde initial + recettes − dépenses = solde final, pour la caisse comme pour la banque.</div>'
    : `<div class="controle-ko">⚠ Contrôle : ${alertes.map((a) => e(a.texte)).join(' ') || 'écart détecté.'}</div>`;

  const enteteWord = word
    ? `<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
       <style>@page WordSection1 { size: 841.9pt 595.3pt; mso-page-orientation: landscape; margin: 34pt; } div.WordSection1 { page: WordSection1; }</style>`
    : '';

  return `<!DOCTYPE html>
<html lang="fr" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>${e(titreBilan(annee, mois))}</title>
${enteteWord}
<style>${STYLE}</style>
</head>
<body><div class="WordSection1">
  <div class="entete">
    <div class="marque">COMPTA — ÉTAT DE GESTION CAISSE ET BANQUE</div>
    <h1>${e(titreBilan(annee, mois))}</h1>
    <div class="periode">Période du ${isoVersAffichage(debut)} au ${isoVersAffichage(fin)} · Montants en ${DEVISE}</div>
  </div>

  <h2>Synthèse du mois</h2>
  <table class="synthese">
    <thead><tr><th></th><th class="n">Caisse</th><th class="n">Banque</th><th class="n">Total</th></tr></thead>
    <tbody>
      <tr><td>Solde initial (report)</td>${cellule(ouverture.caisse)}${cellule(ouverture.banque)}${cellule(ouverture.total)}</tr>
      <tr><td>+ Recettes</td>${cellule(entrees.caisse)}${cellule(entrees.banque)}${cellule(entrees.total)}</tr>
      <tr><td>− Dépenses</td>${cellule(sorties.caisse)}${cellule(sorties.banque)}${cellule(sorties.total)}</tr>
      <tr class="total"><td>= Solde final</td>${cellule(cloture.caisse)}${cellule(cloture.banque)}${cellule(cloture.total)}</tr>
    </tbody>
  </table>

  <div class="arrete"><b>Arrêté le présent état à la somme de :</b> ${e(nombreEnLettres(cloture.total))} (${nb(cloture.total)} ${DEVISE}).</div>
  ${controleHtml}

  <h2>Détail des écritures</h2>
  <table>
    <thead><tr>
      <th style="width:7%">Date</th><th style="width:6%">N° pièce</th><th>Libellé</th><th style="width:9%">Référence</th>
      <th style="width:9%">Ventilation</th><th class="n" style="width:8.5%">Recettes</th><th class="n" style="width:8.5%">Dépenses</th>
      <th class="n" style="width:8.5%">Solde caisse</th><th class="n" style="width:8.5%">Solde banque</th><th class="n" style="width:8.5%">Solde total</th>
    </tr></thead>
    <tbody>
      <tr class="report"><td>${isoVersAffichage(debut)}</td><td></td><td>Report — solde initial</td><td></td><td></td><td></td><td></td>
        ${cellule(ouverture.caisse)}${cellule(ouverture.banque)}${cellule(ouverture.total)}</tr>
      ${lignesHtml}
      <tr class="total"><td colspan="5">TOTAUX DU MOIS</td><td class="n rec">${nb(calcul.recettes)}</td><td class="n dep">${nb(calcul.depenses)}</td>
        ${cellule(cloture.caisse)}${cellule(cloture.banque)}${cellule(cloture.total)}</tr>
    </tbody>
  </table>
  ${lignes.length === 0 ? '<p><i>Aucune écriture pour ce mois.</i></p>' : ''}

  <table class="signatures"><tr>
    <td>Établi par :<div class="ligne-sign"></div></td>
    <td>Vérifié par :<div class="ligne-sign"></div></td>
  </tr></table>
  <div class="pied">Document généré par COMPTA le ${e(dateLongue(etabliLe))} — ${e(MOIS[mois - 1])} ${annee}</div>
</div></body></html>`;
};
