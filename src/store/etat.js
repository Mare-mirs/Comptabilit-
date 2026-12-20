// etat.js - État global : valeurs de départ + reducer.
const maintenant = new Date();

export const reglagesParDefaut = {
  mode: 'systeme',        // 'systeme' | 'clair' | 'sombre'
  accent: 'violet',       // voir ACCENTS dans config/theme.js
  syncUrl: '',            // adresse du logiciel du PC
  syncToken: '',          // clé d'accès (facultative)
  syncAuto: false,        // envoyer après chaque saisie
  derniereSync: null,     // date ISO du dernier envoi réussi
};

export const etatInitial = {
  pret: false,
  erreurInit: null,
  anneeCourante: maintenant.getFullYear(),
  moisCourant: maintenant.getMonth() + 1,
  ouverture: { caisse: 0, banque: 0, manuel: false },
  ecritures: [],
  recherche: '',
  chargement: false,
  reglages: reglagesParDefaut,
  synchro: { enCours: false, enAttente: 0, resultat: null }, // resultat : { ok, message, date }
};

export function reducer(etat, action) {
  switch (action.type) {
    case 'PRET': return { ...etat, pret: true };
    case 'ERREUR_INIT': return { ...etat, erreurInit: action.message };
    case 'MOIS': return { ...etat, anneeCourante: action.annee, moisCourant: action.mois, ecritures: [] };
    case 'DONNEES': return { ...etat, ouverture: action.ouverture, ecritures: action.ecritures };
    case 'RECHERCHE': return { ...etat, recherche: action.recherche };
    case 'CHARGEMENT': return { ...etat, chargement: action.chargement };
    case 'REGLAGES': return { ...etat, reglages: { ...etat.reglages, ...action.valeurs } };
    case 'SYNC': return { ...etat, synchro: { ...etat.synchro, ...action.valeurs } };
    default: return etat;
  }
}
