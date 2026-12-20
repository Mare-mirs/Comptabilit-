// AppProvider.js - État global + actions (Context). Règle : chaque modification de la base est
// suivie d'un rechargement COMPLET du mois (écritures + report), donc l'écran est toujours cohérent.
import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import {
  initialiserBase, listerPeriode, ajouterEcriture as dbAjouter,
  modifierEcriture as dbModifier, supprimerEcriture as dbSupprimer,
  lireParametres, ecrireParametre,
} from '../donnees/baseDeDonnees';
import { envoyerAuPc, testerConnexion, compterEnAttente, toutRenvoyer } from '../services/synchro';
import { normaliserUrl, resumeEnvoi } from '../logique/synchro';
import { chargerOuverture, definirOuverture, retablirReportAutomatique } from '../donnees/ouvertures';
import { plageDuMois } from '../logique/dates';
import { etatInitial, reducer, reglagesParDefaut } from './etat';

// Clé du réglage dans l'application -> clé enregistrée dans la base
const CLES_REGLAGES = {
  mode: 'param_mode', accent: 'param_accent', syncUrl: 'param_sync_url',
  syncToken: 'param_sync_token', syncAuto: 'param_sync_auto', derniereSync: 'param_sync_derniere',
};
const lireReglages = (p) => ({
  mode: ['systeme', 'clair', 'sombre'].includes(p.param_mode) ? p.param_mode : reglagesParDefaut.mode,
  accent: p.param_accent || reglagesParDefaut.accent,
  syncUrl: p.param_sync_url || '',
  syncToken: p.param_sync_token || '',
  syncAuto: p.param_sync_auto === '1',
  derniereSync: p.param_sync_derniere || null,
});

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [etat, dispatch] = useReducer(reducer, etatInitial);
  const courant = useRef(etat);          // toujours l'état le plus récent (pas de valeur périmée)
  courant.current = etat;
  const numeroChargement = useRef(0);    // ignore les réponses d'un chargement dépassé
  const relancerSync = useRef(false);    // une saisie est arrivée pendant un envoi : renvoyer ensuite

  const actions = useMemo(() => {
    const charger = async (annee, mois) => {
      const numero = ++numeroChargement.current;
      dispatch({ type: 'CHARGEMENT', chargement: true });
      try {
        const { debut, fin } = plageDuMois(annee, mois);
        const [ouverture, ecritures] = await Promise.all([chargerOuverture(annee, mois), listerPeriode(debut, fin)]);
        if (numero === numeroChargement.current) dispatch({ type: 'DONNEES', ouverture, ecritures });
      } finally {
        if (numero === numeroChargement.current) dispatch({ type: 'CHARGEMENT', chargement: false });
      }
    };

    const rechargerMoisCourant = () => charger(courant.current.anneeCourante, courant.current.moisCourant);

    // Après une saisie, on affiche le mois de la date de l'écriture (sinon elle semblerait disparaître)
    const afficherMoisDe = async (dateIso) => {
      const annee = parseInt(dateIso.slice(0, 4), 10);
      const mois = parseInt(dateIso.slice(5, 7), 10);
      if (annee !== courant.current.anneeCourante || mois !== courant.current.moisCourant) {
        dispatch({ type: 'MOIS', annee, mois });
        await charger(annee, mois);
      } else {
        await charger(annee, mois);
      }
    };

    const rafraichirAttente = async () => {
      try { dispatch({ type: 'SYNC', valeurs: { enAttente: await compterEnAttente() } }); } catch (e) { /* sans importance */ }
    };

    const ecrireReglages = async (valeurs) => {
      for (const [cle, valeur] of Object.entries(valeurs)) {
        await ecrireParametre(CLES_REGLAGES[cle], typeof valeur === 'boolean' ? (valeur ? '1' : '0') : (valeur ?? ''));
      }
      dispatch({ type: 'REGLAGES', valeurs });
    };

    // Envoie au PC ce qui est nouveau / modifié / supprimé. Ne lève jamais d'erreur : renvoie { ok, message }.
    const synchroniser = async ({ auto = false } = {}) => {
      const { syncUrl, syncToken } = courant.current.reglages;
      const url = normaliserUrl(syncUrl);
      if (!url) return { ok: false, message: "L'adresse du PC n'est pas renseignée dans les réglages." };
      if (courant.current.synchro.enCours) { if (auto) relancerSync.current = true; return { ok: false, message: 'Un envoi est déjà en cours.' }; }
      dispatch({ type: 'SYNC', valeurs: { enCours: true } });
      let resultat;
      try {
        const r = await envoyerAuPc({ url, token: syncToken });
        const quand = new Date().toISOString();
        await ecrireReglages({ derniereSync: quand });
        resultat = { ok: true, message: resumeEnvoi(r), date: quand };
      } catch (e) {
        resultat = { ok: false, message: e.message, date: new Date().toISOString() };
      }
      dispatch({ type: 'SYNC', valeurs: { enCours: false, resultat } });
      await rafraichirAttente();
      if (relancerSync.current) { relancerSync.current = false; return synchroniser({ auto: true }); }
      return resultat;
    };

    // Après une saisie : envoi automatique en arrière-plan si l'utilisateur l'a activé
    const envoiAutomatique = () => {
      const { syncAuto, syncUrl } = courant.current.reglages;
      if (syncAuto && normaliserUrl(syncUrl)) synchroniser({ auto: true });
      else rafraichirAttente();
    };

    return {
      demarrer: async () => {
        try {
          await initialiserBase();
          dispatch({ type: 'REGLAGES', valeurs: lireReglages(await lireParametres()) });
          dispatch({ type: 'PRET' });
          await rechargerMoisCourant();
          await rafraichirAttente();
        } catch (e) {
          dispatch({ type: 'ERREUR_INIT', message: e.message });
        }
      },
      changerMois: async (annee, mois) => {
        dispatch({ type: 'MOIS', annee, mois });
        await charger(annee, mois);
      },
      rechercher: (texte) => dispatch({ type: 'RECHERCHE', recherche: texte }),
      ajouterEcriture: async (valeurs) => { await dbAjouter(valeurs); await afficherMoisDe(valeurs.dateIso); envoiAutomatique(); },
      modifierEcriture: async (id, valeurs) => { await dbModifier(id, valeurs); await afficherMoisDe(valeurs.dateIso); envoiAutomatique(); },
      supprimerEcriture: async (id) => { await dbSupprimer(id); await rechargerMoisCourant(); envoiAutomatique(); },
      definirReglages: ecrireReglages,
      synchroniser,
      tester: async ({ url, token }) => {
        const adresse = normaliserUrl(url);
        if (!adresse) return { ok: false, message: "Adresse invalide. Exemple : http://192.168.1.20:8080" };
        try { await testerConnexion({ url: adresse, token }); return { ok: true, message: 'Connexion réussie : le PC répond.' }; }
        catch (e) { return { ok: false, message: e.message }; }
      },
      toutRenvoyer: async () => { await toutRenvoyer(); await rafraichirAttente(); },
      definirOuverture: async (caisseCentimes, banqueCentimes) => {
        await definirOuverture(courant.current.anneeCourante, courant.current.moisCourant, caisseCentimes, banqueCentimes);
        await rechargerMoisCourant();
      },
      retablirReport: async () => {
        await retablirReportAutomatique(courant.current.anneeCourante, courant.current.moisCourant);
        await rechargerMoisCourant();
      },
    };
  }, []);

  useEffect(() => { actions.demarrer(); }, [actions]);

  const valeur = useMemo(() => ({ etat, actions }), [etat, actions]);
  return <AppContext.Provider value={valeur}>{children}</AppContext.Provider>;
};

export const useAppli = () => useContext(AppContext);
