// synchro.js - Règles PURES de l'envoi des écritures vers le logiciel du PC (aucun réseau ici).
//
// Principe : l'application garde, pour chaque écriture déjà envoyée, une « empreinte » (résumé de son
// contenu). Une écriture est « en attente » si elle n'a jamais été envoyée ou si elle a changé depuis.
// Une écriture envoyée puis supprimée est signalée au PC dans la liste `supprimees`.
import { TYPE_RECETTE } from '../config/constantes.js';

export const VERSION_PROTOCOLE = 1;
export const TAILLE_LOT = 200; // nombre d'écritures par envoi

// Résumé du contenu d'une écriture : change dès qu'un champ envoyé change.
export const empreinteEcriture = (e) => JSON.stringify([
  e.date, e.numero || '', e.libelle || '', e.reference || '', e.type_op,
  Math.round(Number(e.montant) * 100), Math.round(Number(e.caisse || 0) * 100), Math.round(Number(e.banque || 0) * 100),
]);

// empreintes = { "12": "<empreinte envoyée>", ... } (id -> empreinte au dernier envoi réussi)
export const calculerEnAttente = (ecritures, empreintes) => {
  const presents = new Set();
  const aEnvoyer = ecritures.filter((e) => {
    presents.add(e.id);
    return empreintes[e.id] !== empreinteEcriture(e);
  });
  const supprimees = Object.keys(empreintes).map(Number).filter((id) => !presents.has(id));
  return { aEnvoyer, supprimees };
};

export const decouper = (liste, taille = TAILLE_LOT) => {
  const lots = [];
  for (let i = 0; i < liste.length; i += taille) lots.push(liste.slice(i, i + taille));
  return lots;
};

// Une écriture telle que le PC la reçoit. `caisse` et `banque` sont des mouvements SIGNÉS
// (négatifs pour une dépense) ; leur somme vaut +montant (recette) ou -montant (dépense).
export const versLigneEnvoi = (e, appareil) => ({
  uid: `${appareil}-${e.id}`,
  id: e.id,
  date: e.date, // aaaa-mm-jj
  numero: e.numero || '',
  libelle: e.libelle || '',
  reference: e.reference || '',
  type: e.type_op === TYPE_RECETTE ? 'recette' : 'depense',
  montant: Number(e.montant),
  caisse: Number(e.caisse || 0),
  banque: Number(e.banque || 0),
});

export const construirePayload = ({ appareil, devise, ecritures = [], supprimees = [], maintenant = new Date() }) => ({
  version: VERSION_PROTOCOLE,
  action: 'sync',
  appareil,
  envoye_le: maintenant.toISOString(),
  devise,
  ecritures: ecritures.map((e) => versLigneEnvoi(e, appareil)),
  supprimees: supprimees.map((id) => ({ uid: `${appareil}-${id}`, id })),
});

export const construirePayloadTest = (appareil, maintenant = new Date()) => ({
  version: VERSION_PROTOCOLE, action: 'test', appareil, envoye_le: maintenant.toISOString(),
});

// Adresse saisie par l'utilisateur -> adresse complète, ou null si elle est inutilisable.
export const normaliserUrl = (texte) => {
  let t = String(texte ?? '').trim();
  if (!t) return null;
  if (!/^https?:\/\//i.test(t)) t = `http://${t}`;
  return /^https?:\/\/[^\s/?#]+([/?#]\S*)?$/i.test(t) ? t : null;
};

export const messageStatut = (statut) => {
  if (statut === 401 || statut === 403) return "Le PC a refusé la clé d'accès. Vérifiez la clé saisie dans les réglages.";
  if (statut === 404) return "Adresse introuvable sur le PC (erreur 404). Vérifiez la fin de l'adresse.";
  if (statut >= 500) return `Le logiciel du PC a signalé une erreur (code ${statut}).`;
  return `Réponse inattendue du PC (code ${statut}).`;
};

export const MESSAGE_DELAI = "Le PC ne répond pas (délai dépassé). Vérifiez l'adresse, que le logiciel du PC est lancé et que le téléphone est sur le même Wi-Fi.";
export const MESSAGE_RESEAU = "Connexion impossible. Vérifiez l'adresse, le Wi-Fi et que le logiciel du PC est lancé.";

export const resumeEnvoi = ({ envoyees, supprimees }) => {
  if (envoyees === 0 && supprimees === 0) return 'Tout est déjà à jour sur le PC.';
  const parties = [];
  if (envoyees > 0) parties.push(`${envoyees} écriture${envoyees > 1 ? 's' : ''} envoyée${envoyees > 1 ? 's' : ''}`);
  if (supprimees > 0) parties.push(`${supprimees} suppression${supprimees > 1 ? 's' : ''} transmise${supprimees > 1 ? 's' : ''}`);
  return `${parties.join(' et ')}.`;
};

const deux = (n) => String(n).padStart(2, '0');
export const formaterDateSync = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${deux(d.getDate())}/${deux(d.getMonth() + 1)}/${d.getFullYear()} à ${deux(d.getHours())}:${deux(d.getMinutes())}`;
};
