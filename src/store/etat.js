// etat.js - État global : valeurs de départ + reducer.
const maintenant = new Date();

export const etatInitial = {
  pret: false,
  erreurInit: null,
  anneeCourante: maintenant.getFullYear(),
  moisCourant: maintenant.getMonth() + 1,
  ouverture: { caisse: 0, banque: 0, manuel: false },
  ecritures: [],
  recherche: '',
  chargement: false,
};

export function reducer(etat, action) {
  switch (action.type) {
    case 'PRET': return { ...etat, pret: true };
    case 'ERREUR_INIT': return { ...etat, erreurInit: action.message };
    case 'MOIS': return { ...etat, anneeCourante: action.annee, moisCourant: action.mois, ecritures: [] };
    case 'DONNEES': return { ...etat, ouverture: action.ouverture, ecritures: action.ecritures };
    case 'RECHERCHE': return { ...etat, recherche: action.recherche };
    case 'CHARGEMENT': return { ...etat, chargement: action.chargement };
    default: return etat;
  }
}
