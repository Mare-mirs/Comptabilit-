// baseDeDonnees.js - Accès SQLite (API asynchrone d'expo-sqlite 14). Seul fichier qui écrit du SQL.
// Tables : `entries` (écritures) et `meta` (soldes initiaux saisis à la main : "ancres").
import * as SQLite from 'expo-sqlite';
import { NOM_BASE } from '../config/constantes';

let promesseBase = null;
const base = () => {
  if (!promesseBase) promesseBase = SQLite.openDatabaseAsync(NOM_BASE);
  return promesseBase;
};

export const initialiserBase = async () => {
  const db = await base();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      numero TEXT,
      libelle TEXT,
      reference TEXT,
      type_op TEXT NOT NULL,
      montant REAL NOT NULL,
      caisse REAL DEFAULT 0.0,
      banque REAL DEFAULT 0.0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT);
    CREATE TABLE IF NOT EXISTS synchro (id INTEGER PRIMARY KEY, empreinte TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(date);
  `);
};

// ─── Écritures ───────────────────────────────────────────────────────────────

const COLONNES = 'id, date, numero, libelle, reference, type_op, montant, caisse, banque';

export const ajouterEcriture = async (e) => {
  const db = await base();
  const r = await db.runAsync(
    'INSERT INTO entries(date, numero, libelle, reference, type_op, montant, caisse, banque) VALUES(?,?,?,?,?,?,?,?)',
    [e.dateIso, e.numero, e.libelle, e.reference, e.typeOp, e.montant, e.caisse, e.banque]
  );
  return r.lastInsertRowId;
};

export const modifierEcriture = async (id, e) => {
  const db = await base();
  await db.runAsync(
    'UPDATE entries SET date=?, numero=?, libelle=?, reference=?, type_op=?, montant=?, caisse=?, banque=? WHERE id=?',
    [e.dateIso, e.numero, e.libelle, e.reference, e.typeOp, e.montant, e.caisse, e.banque, id]
  );
};

export const supprimerEcriture = async (id) => {
  const db = await base();
  await db.runAsync('DELETE FROM entries WHERE id=?', [id]);
};

// Écritures d'un mois (dates ISO), dans l'ordre : date puis ordre de saisie
export const listerPeriode = async (dateDebut, dateFin) => {
  const db = await base();
  return db.getAllAsync(
    `SELECT ${COLONNES} FROM entries WHERE date >= ? AND date <= ? ORDER BY date, id`,
    [dateDebut, dateFin]
  );
};

// Somme des mouvements de chaque mois, en CENTIMES entiers : { "2026-12": { caisse, banque } }
export const lireTotauxParMois = async () => {
  const db = await base();
  const lignes = await db.getAllAsync(
    `SELECT substr(date, 1, 7) AS mois,
            SUM(ROUND(COALESCE(caisse, 0) * 100)) AS caisse,
            SUM(ROUND(COALESCE(banque, 0) * 100)) AS banque
       FROM entries GROUP BY substr(date, 1, 7)`
  );
  const totaux = {};
  for (const l of lignes) totaux[l.mois] = { caisse: Math.round(l.caisse), banque: Math.round(l.banque) };
  return totaux;
};

// ─── Soldes initiaux saisis à la main ("ancres"), stockés en centimes ────────

const cleCaisse = (cle) => `ancre_caisse_${cle}`;
const cleBanque = (cle) => `ancre_banque_${cle}`;

export const lireAncres = async () => {
  const db = await base();
  const lignes = await db.getAllAsync("SELECT k, v FROM meta WHERE k LIKE 'ancre\\_%' ESCAPE '\\'");
  const ancres = {};
  for (const { k, v } of lignes) {
    const m = /^ancre_(caisse|banque)_(\d{4}-\d{2})$/.exec(k);
    if (!m) continue;
    const [, compte, cle] = m;
    if (!ancres[cle]) ancres[cle] = { caisse: 0, banque: 0 };
    ancres[cle][compte] = parseInt(v, 10) || 0;
  }
  return ancres;
};

export const definirAncre = async (cle, caisseCentimes, banqueCentimes) => {
  const db = await base();
  await db.withTransactionAsync(async () => {
    await db.runAsync('INSERT OR REPLACE INTO meta(k, v) VALUES(?, ?)', [cleCaisse(cle), String(caisseCentimes)]);
    await db.runAsync('INSERT OR REPLACE INTO meta(k, v) VALUES(?, ?)', [cleBanque(cle), String(banqueCentimes)]);
  });
};

export const supprimerAncre = async (cle) => {
  const db = await base();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM meta WHERE k IN (?, ?)', [cleCaisse(cle), cleBanque(cle)]);
  });
};

// ─── Toutes les écritures (pour l'envoi au PC) ───────────────────────────────

export const listerToutes = async () => {
  const db = await base();
  return db.getAllAsync(`SELECT ${COLONNES} FROM entries ORDER BY date, id`);
};

// ─── Réglages (thème, connexion au PC) : table meta, clés « param_… » ────────

export const lireParametres = async () => {
  const db = await base();
  const lignes = await db.getAllAsync("SELECT k, v FROM meta WHERE k LIKE 'param\\_%' ESCAPE '\\'");
  const parametres = {};
  for (const { k, v } of lignes) parametres[k] = v;
  return parametres;
};

export const ecrireParametre = async (cle, valeur) => {
  const db = await base();
  await db.runAsync('INSERT OR REPLACE INTO meta(k, v) VALUES(?, ?)', [cle, String(valeur ?? '')]);
};

// Identifiant propre à ce téléphone (créé une fois), pour que le PC distingue plusieurs appareils
export const lireAppareilId = async () => {
  const db = await base();
  const ligne = await db.getFirstAsync("SELECT v FROM meta WHERE k = 'appareil_id'");
  if (ligne && ligne.v) return ligne.v;
  const id = `tel-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
  await db.runAsync("INSERT OR REPLACE INTO meta(k, v) VALUES('appareil_id', ?)", [id]);
  return id;
};

// ─── Suivi des envois : empreinte de chaque écriture au dernier envoi réussi ──

export const lireEmpreintes = async () => {
  const db = await base();
  const lignes = await db.getAllAsync('SELECT id, empreinte FROM synchro');
  const empreintes = {};
  for (const l of lignes) empreintes[l.id] = l.empreinte;
  return empreintes;
};

export const marquerEnvoyees = async (paires) => {
  const db = await base();
  await db.withTransactionAsync(async () => {
    for (const { id, empreinte } of paires) {
      await db.runAsync('INSERT OR REPLACE INTO synchro(id, empreinte) VALUES(?, ?)', [id, empreinte]);
    }
  });
};

export const oublierEnvoyees = async (ids) => {
  const db = await base();
  await db.withTransactionAsync(async () => {
    for (const id of ids) await db.runAsync('DELETE FROM synchro WHERE id = ?', [id]);
  });
};

export const viderEmpreintes = async () => {
  const db = await base();
  await db.runAsync('DELETE FROM synchro');
};
