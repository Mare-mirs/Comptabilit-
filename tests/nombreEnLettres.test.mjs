import test from 'node:test';
import assert from 'node:assert/strict';
import { nombreEnLettres } from '../src/logique/nombreEnLettres.js';

const cas = {
  0: 'Zéro franc CFA', 1: 'Un franc CFA', 2: 'Deux francs CFA', 21: 'Vingt et un francs CFA',
  71: 'Soixante et onze francs CFA', 72: 'Soixante-douze francs CFA', 80: 'Quatre-vingts francs CFA',
  81: 'Quatre-vingt-un francs CFA', 91: 'Quatre-vingt-onze francs CFA', 99: 'Quatre-vingt-dix-neuf francs CFA',
  100: 'Cent francs CFA', 101: 'Cent un francs CFA', 200: 'Deux cents francs CFA', 201: 'Deux cent un francs CFA',
  280: 'Deux cent quatre-vingts francs CFA', 1000: 'Mille francs CFA', 1001: 'Mille un francs CFA',
  2000: 'Deux mille francs CFA', 21000: 'Vingt et un mille francs CFA',
  80000: 'Quatre-vingt mille francs CFA', 200000: 'Deux cent mille francs CFA',
  300000: 'Trois cent mille francs CFA', 999999: 'Neuf cent quatre-vingt-dix-neuf mille neuf cent quatre-vingt-dix-neuf francs CFA',
  1000000: 'Un million de francs CFA', 2000000: 'Deux millions de francs CFA',
  1200000: 'Un million deux cent mille francs CFA', 200000000: 'Deux cents millions de francs CFA',
  280000000: 'Deux cent quatre-vingts millions de francs CFA', 1000000000: 'Un milliard de francs CFA',
  2500000: 'Deux millions cinq cent mille francs CFA',
  1234.5: 'Mille deux cent trente-quatre francs CFA et cinquante centimes',
  0.01: 'Zéro franc CFA et un centime', '-250': 'Moins deux cent cinquante francs CFA',
};
for (const [n, attendu] of Object.entries(cas)) test(`en lettres : ${n}`, () => assert.equal(nombreEnLettres(Number(n)), attendu));
test('valeur invalide', () => assert.equal(nombreEnLettres('abc'), ''));
