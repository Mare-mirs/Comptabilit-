import test from 'node:test';
import assert from 'node:assert/strict';
import { calculerLivre, decrireControle } from '../src/logique/calculs.js';
import { repartirMontant, ventilationDepuisEcriture } from '../src/logique/ventilation.js';
import { ouvertureDuMois } from '../src/logique/report.js';
import { validerSaisieEcriture, validerOuverture } from '../src/logique/validation.js';
import { filtrerLignes } from '../src/logique/recherche.js';

const ecr = (id, date, type, montant, caisse, banque, libelle = 'x') => ({ id, date, libelle, numero: '', reference: '', type_op: type, montant, caisse, banque });

test('scénario de référence', () => {
  const r = calculerLivre({
    ouverture: { caisse: 5000, banque: 2000 },
    ecritures: [
      ecr(1, '2026-12-02', 'Recette', 1000, 1000, 0),
      ecr(2, '2026-12-03', 'Dépense', 400, 0, -400),          // dépense payée par la banque
      ecr(3, '2026-12-04', 'Recette', 500.5, 200, 300.5),
      ecr(4, '2026-12-05', 'Dépense', 150, -100, -50),
    ],
  });
  assert.deepEqual(r.ouverture, { caisse: 5000, banque: 2000, total: 7000 });
  assert.equal(r.recettes, 1500.5); assert.equal(r.depenses, 550); assert.equal(r.reste, 950.5);
  // Une dépense bancaire ne touche PAS la caisse
  assert.equal(r.lignes[1].soldeCaisse, 6000); assert.equal(r.lignes[1].soldeBanque, 1600);
  assert.deepEqual(r.cloture, { caisse: 6100, banque: 1850.5, total: 7950.5 });
  assert.equal(r.cloture.total, r.ouverture.total + r.reste);
  assert.deepEqual(r.entrees, { caisse: 1200, banque: 300.5, total: 1500.5 });
  assert.deepEqual(r.sorties, { caisse: 100, banque: 450, total: 550 });
  assert.equal(r.controle.ok, true);
  assert.deepEqual(decrireControle(r.controle), []);
});

test('aucune erreur de virgule flottante sur 1000 écritures de 0,10', () => {
  const ecritures = Array.from({ length: 1000 }, (_, i) => ecr(i, '2026-01-01', 'Recette', 0.1, 0.1, 0));
  const r = calculerLivre({ ecritures, ouverture: { caisse: 0, banque: 0 } });
  assert.equal(r.cloture.total, 100); assert.equal(r.controle.ecart, 0);
});

test('propriétés sur données aléatoires (2000 tirages)', () => {
  let graine = 12345;
  const alea = () => (graine = (graine * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let t = 0; t < 2000; t++) {
    const n = Math.floor(alea() * 12);
    const ecritures = [];
    for (let i = 0; i < n; i++) {
      const type = alea() < 0.5 ? 'Recette' : 'Dépense';
      const mc = 1 + Math.floor(alea() * 5000000);
      const ventilation = ['caisse', 'banque', 'partage'][Math.floor(alea() * 3)];
      const part = ventilation === 'partage' && mc > 2 ? 1 + Math.floor(alea() * (mc - 2)) : 0;
      const v = ventilation === 'partage' && mc <= 2 ? 'caisse' : ventilation;
      const { caisse, banque } = repartirMontant({ typeOp: type, montantCentimes: mc, ventilation: v, partCaisseCentimes: part });
      assert.equal(caisse + banque, type === 'Recette' ? mc : -mc);          // règle d'or
      ecritures.push(ecr(i, '2026-05-01', type, mc / 100, caisse / 100, banque / 100));
    }
    const oc = Math.round((alea() - 0.3) * 1e6) / 100, ob = Math.round((alea() - 0.3) * 1e6) / 100;
    const r = calculerLivre({ ecritures, ouverture: { caisse: oc, banque: ob } });
    assert.equal(r.controle.ecart, 0);
    assert.equal(r.controle.ok, true);
    assert.equal(Math.round(r.cloture.total * 100), Math.round((oc + ob + r.reste) * 100));
    // chaque compte : initial + entrées - sorties = final
    for (const c of ['caisse', 'banque']) assert.equal(Math.round(r.cloture[c] * 100), Math.round((r.ouverture[c] + r.entrees[c] - r.sorties[c]) * 100));
    if (r.lignes.length) assert.equal(r.lignes.at(-1).soldeTotal, r.cloture.total);
  }
});

test('détection des écritures incohérentes et de la caisse négative', () => {
  const r = calculerLivre({ ouverture: { caisse: 0, banque: 0 }, ecritures: [ecr(1, '2026-03-04', 'Dépense', 100, -60, -30)] });
  assert.equal(r.controle.ok, false);
  assert.equal(r.controle.anomalies.length, 1);
  const m = decrireControle(r.controle);
  assert.equal(m.length, 2); assert.match(m[1].texte, /04\/03\/2026/);
});

test('ventilation : aller-retour', () => {
  for (const [typ, v, part] of [['Recette', 'caisse', 0], ['Dépense', 'banque', 0], ['Dépense', 'partage', 25050]]) {
    const { caisse, banque } = repartirMontant({ typeOp: typ, montantCentimes: 100000, ventilation: v, partCaisseCentimes: part });
    const retour = ventilationDepuisEcriture({ caisse: caisse / 100, banque: banque / 100 });
    assert.equal(retour.ventilation, v);
  }
});

test('report mensuel = clôture du mois précédent, jamais figé', () => {
  const totaux = { '2026-01': { caisse: 1000, banque: 500 }, '2026-02': { caisse: -300, banque: 200 }, '2026-04': { caisse: 50, banque: 0 } };
  assert.deepEqual(ouvertureDuMois('2026-01', {}, totaux), { caisse: 0, banque: 0, manuel: false });
  assert.deepEqual(ouvertureDuMois('2026-02', {}, totaux), { caisse: 1000, banque: 500, manuel: false });
  assert.deepEqual(ouvertureDuMois('2026-03', {}, totaux), { caisse: 700, banque: 700, manuel: false });
  assert.deepEqual(ouvertureDuMois('2026-04', {}, totaux), { caisse: 700, banque: 700, manuel: false }); // mois sans écriture au milieu
  assert.deepEqual(ouvertureDuMois('2026-05', {}, totaux), { caisse: 750, banque: 700, manuel: false });
  // ancre manuelle : repart de la valeur saisie et se propage
  const ancres = { '2026-02': { caisse: 10000, banque: 0 } };
  assert.deepEqual(ouvertureDuMois('2026-02', ancres, totaux), { caisse: 10000, banque: 0, manuel: true });
  assert.deepEqual(ouvertureDuMois('2026-03', ancres, totaux), { caisse: 9700, banque: 200, manuel: false });
  // modifier une écriture de janvier change le report de mars si pas d'ancre
  totaux['2026-01'] = { caisse: 2000, banque: 500 };
  assert.deepEqual(ouvertureDuMois('2026-03', {}, totaux), { caisse: 1700, banque: 700, manuel: false });
  // changement d'année
  assert.deepEqual(ouvertureDuMois('2027-01', { '2026-11': { caisse: 100, banque: 0 } }, { '2026-12': { caisse: 5, banque: 5 } }), { caisse: 105, banque: 5, manuel: false });
});

test('validation de la saisie', () => {
  const base = { date: '25/12/2026', numero: ' 12 ', libelle: ' Vente ', reference: '', typeOp: 'Recette', montant: '1 500,5', ventilation: 'caisse', partCaisse: '' };
  const ok = validerSaisieEcriture(base);
  assert.deepEqual(ok.erreurs, {});
  assert.deepEqual(ok.valeurs, { dateIso: '2026-12-25', numero: '12', libelle: 'Vente', reference: '', typeOp: 'Recette', montant: 1500.5, caisse: 1500.5, banque: 0 });
  const dep = validerSaisieEcriture({ ...base, typeOp: 'Dépense', ventilation: 'partage', partCaisse: '500' });
  assert.equal(dep.valeurs.caisse, -500); assert.equal(dep.valeurs.banque, -1000.5);
  assert.ok(validerSaisieEcriture({ ...base, date: '31/02/2026' }).erreurs.date);
  assert.ok(validerSaisieEcriture({ ...base, libelle: '  ' }).erreurs.libelle);
  assert.ok(validerSaisieEcriture({ ...base, montant: '0' }).erreurs.montant);
  assert.ok(validerSaisieEcriture({ ...base, ventilation: 'partage', partCaisse: '1500,5' }).erreurs.partCaisse);
  assert.ok(validerSaisieEcriture({ ...base, ventilation: 'partage', partCaisse: '0' }).erreurs.partCaisse);
  assert.deepEqual(validerOuverture({ caisse: '', banque: '-20,5' }).valeurs, { caisse: 0, banque: -2050 });
  assert.ok(validerOuverture({ caisse: 'x', banque: '' }).erreurs.caisse);
});

test('recherche sans accents ni majuscules', () => {
  const l = [{ libelle: 'Achat Électricité', numero: '7', reference: 'FAC-1' }, { libelle: 'Loyer', numero: '', reference: '' }];
  assert.equal(filtrerLignes(l, 'electricite').length, 1);
  assert.equal(filtrerLignes(l, 'fac').length, 1);
  assert.equal(filtrerLignes(l, '').length, 2);
});
