import test from 'node:test';
import assert from 'node:assert/strict';
import {
  empreinteEcriture, calculerEnAttente, decouper, construirePayload, normaliserUrl, messageStatut, resumeEnvoi,
} from '../src/logique/synchro.js';

const e = (id, extra = {}) => ({ id, date: '2026-12-01', numero: '1', libelle: 'Vente', reference: '', type_op: 'Recette', montant: 1000, caisse: 1000, banque: 0, ...extra });

test('rien envoyé : tout est en attente', () => {
  const r = calculerEnAttente([e(1), e(2)], {});
  assert.equal(r.aEnvoyer.length, 2);
  assert.deepEqual(r.supprimees, []);
});

test('écriture inchangée : rien à envoyer ; modifiée : renvoyée', () => {
  const emp = { 1: empreinteEcriture(e(1)), 2: empreinteEcriture(e(2)) };
  assert.equal(calculerEnAttente([e(1), e(2)], emp).aEnvoyer.length, 0);
  const r = calculerEnAttente([e(1), e(2, { montant: 1500, caisse: 1500 })], emp);
  assert.deepEqual(r.aEnvoyer.map((x) => x.id), [2]);
});

test('écriture envoyée puis supprimée : signalée en suppression', () => {
  const emp = { 1: empreinteEcriture(e(1)), 7: 'x' };
  const r = calculerEnAttente([e(1)], emp);
  assert.deepEqual(r.supprimees, [7]);
  assert.equal(r.aEnvoyer.length, 0);
});

test("l'empreinte ignore les écarts d'écriture décimale", () => {
  assert.equal(empreinteEcriture(e(1, { montant: 10.1 + 0.2 })), empreinteEcriture(e(1, { montant: 10.3 })));
});

test('découpage en lots', () => {
  assert.deepEqual(decouper([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(decouper([], 2), []);
});

test('contenu envoyé au PC', () => {
  const p = construirePayload({
    appareil: 'tel-abc', devise: 'FCFA', maintenant: new Date('2026-12-20T10:00:00Z'),
    ecritures: [e(3, { type_op: 'Dépense', montant: 500, caisse: -200, banque: -300 })], supprimees: [9],
  });
  assert.equal(p.action, 'sync');
  assert.equal(p.ecritures[0].uid, 'tel-abc-3');
  assert.equal(p.ecritures[0].type, 'depense');
  assert.equal(p.ecritures[0].caisse + p.ecritures[0].banque, -p.ecritures[0].montant);
  assert.deepEqual(p.supprimees, [{ uid: 'tel-abc-9', id: 9 }]);
  assert.equal(p.envoye_le, '2026-12-20T10:00:00.000Z');
});

test('adresses du PC', () => {
  assert.equal(normaliserUrl('192.168.1.20:8080'), 'http://192.168.1.20:8080');
  assert.equal(normaliserUrl('  https://exemple.org/api/compta  '), 'https://exemple.org/api/compta');
  assert.equal(normaliserUrl(''), null);
  assert.equal(normaliserUrl('http://'), null);
  assert.equal(normaliserUrl('http://a b'), null);
});

test('messages lisibles', () => {
  assert.match(messageStatut(401), /clé/);
  assert.match(messageStatut(404), /404/);
  assert.match(messageStatut(500), /500/);
  assert.equal(resumeEnvoi({ envoyees: 0, supprimees: 0 }), 'Tout est déjà à jour sur le PC.');
  assert.equal(resumeEnvoi({ envoyees: 2, supprimees: 1 }), '2 écritures envoyées et 1 suppression transmise.');
});
