// synchro.js - Envoi des écritures vers le logiciel du PC (réseau). Les règles sont dans logique/synchro.js.
import { DEVISE } from '../config/constantes';
import {
  listerToutes, lireEmpreintes, marquerEnvoyees, oublierEnvoyees, viderEmpreintes, lireAppareilId,
} from '../donnees/baseDeDonnees';
import {
  calculerEnAttente, empreinteEcriture, decouper, construirePayload, construirePayloadTest,
  messageStatut, MESSAGE_DELAI, MESSAGE_RESEAU,
} from '../logique/synchro';

const DELAI_MS = 15000;

// Envoie un document JSON au PC. Lève une erreur au message lisible en cas d'échec.
const poster = async ({ url, token, corps }) => {
  const entetes = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token && token.trim()) entetes.Authorization = `Bearer ${token.trim()}`;
  const controleur = new AbortController();
  const minuteur = setTimeout(() => controleur.abort(), DELAI_MS);
  let reponse;
  try {
    reponse = await fetch(url, { method: 'POST', headers: entetes, body: JSON.stringify(corps), signal: controleur.signal });
  } catch (e) {
    throw new Error(e && e.name === 'AbortError' ? MESSAGE_DELAI : MESSAGE_RESEAU);
  } finally {
    clearTimeout(minuteur);
  }
  if (!reponse.ok) throw new Error(messageStatut(reponse.status));
};

export const testerConnexion = async ({ url, token }) => {
  const appareil = await lireAppareilId();
  await poster({ url, token, corps: construirePayloadTest(appareil) });
};

export const compterEnAttente = async () => {
  const [ecritures, empreintes] = await Promise.all([listerToutes(), lireEmpreintes()]);
  const { aEnvoyer, supprimees } = calculerEnAttente(ecritures, empreintes);
  return aEnvoyer.length + supprimees.length;
};

// Envoie tout ce qui est nouveau, modifié ou supprimé depuis le dernier envoi réussi.
// Chaque lot réussi est marqué tout de suite : en cas de coupure, on reprend là où on s'est arrêté.
export const envoyerAuPc = async ({ url, token }) => {
  const appareil = await lireAppareilId();
  const [ecritures, empreintes] = await Promise.all([listerToutes(), lireEmpreintes()]);
  const { aEnvoyer, supprimees } = calculerEnAttente(ecritures, empreintes);
  if (aEnvoyer.length === 0 && supprimees.length === 0) return { envoyees: 0, supprimees: 0 };

  const lots = decouper(aEnvoyer);
  if (lots.length === 0) lots.push([]);
  let dejaSupprimees = false;
  for (const lot of lots) {
    const lesSuppressions = dejaSupprimees ? [] : supprimees;
    await poster({ url, token, corps: construirePayload({ appareil, devise: DEVISE, ecritures: lot, supprimees: lesSuppressions }) });
    await marquerEnvoyees(lot.map((e) => ({ id: e.id, empreinte: empreinteEcriture(e) })));
    if (!dejaSupprimees) { await oublierEnvoyees(supprimees); dejaSupprimees = true; }
  }
  return { envoyees: aEnvoyer.length, supprimees: supprimees.length };
};

// « Tout renvoyer » : oublie ce qui a été envoyé (utile si le PC a perdu ses données)
export const toutRenvoyer = () => viderEmpreintes();
