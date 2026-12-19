import test from 'node:test';
import assert from 'node:assert/strict';
import { lireMontantEnCentimes, formaterMontant, formaterMontantSigne, formaterMontantCsv, centimesVersSaisie } from '../src/logique/argent.js';
import { lireDate, plageDuMois, cleSuivante, moisPrecedent, moisSuivant } from '../src/logique/dates.js';

test('lecture des montants saisis', () => {
  assert.equal(lireMontantEnCentimes('15 000'), 1500000);
  assert.equal(lireMontantEnCentimes('1500,5'), 150050);
  assert.equal(lireMontantEnCentimes('1500.05'), 150005);
  assert.equal(lireMontantEnCentimes('0,1'), 10);
  assert.equal(lireMontantEnCentimes('1,005'), null);      // 3 décimales refusées
  assert.equal(lireMontantEnCentimes('abc'), null);
  assert.equal(lireMontantEnCentimes(''), null);
  assert.equal(lireMontantEnCentimes('-5'), null);
  assert.equal(lireMontantEnCentimes('-5', { negatifAutorise: true }), -500);
  assert.equal(lireMontantEnCentimes('', { videEgalZero: true }), 0);
  assert.equal(lireMontantEnCentimes('1000000000000'), null); // > 999 999 999 999,99
});
test('formatage', () => {
  assert.equal(formaterMontant(15000), '15\u00A0000');
  assert.equal(formaterMontant(1234.5), '1\u00A0234,50');
  assert.equal(formaterMontant(-300), '-300');
  assert.equal(formaterMontant(0.1 + 0.2), '0,30');       // pas d'erreur flottante visible
  assert.equal(formaterMontantSigne(5), '+5');
  assert.equal(formaterMontantCsv(1234.5), '1234,50');
  assert.equal(centimesVersSaisie(20050), '200,50');
  assert.equal(centimesVersSaisie(20000), '200');
});
test('dates réelles uniquement', () => {
  assert.equal(lireDate('29/02/2024').iso, '2024-02-29');
  assert.equal(lireDate('29/02/2025'), null);
  assert.equal(lireDate('31/04/2026'), null);
  assert.equal(lireDate('5/3/2026').iso, '2026-03-05');
  assert.equal(lireDate('05-03-2026').iso, '2026-03-05');
  assert.equal(lireDate('05/03/26'), null);
  assert.deepEqual(plageDuMois(2024, 2), { debut: '2024-02-01', fin: '2024-02-29' });
  assert.equal(cleSuivante('2026-12'), '2027-01');
  assert.deepEqual(moisPrecedent({ annee: 2026, mois: 1 }), { annee: 2025, mois: 12 });
  assert.deepEqual(moisSuivant({ annee: 2026, mois: 12 }), { annee: 2027, mois: 1 });
});
