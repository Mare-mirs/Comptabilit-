// AppProvider.js - État global + actions (Context). Règle : chaque modification de la base est
// suivie d'un rechargement COMPLET du mois (écritures + report), donc l'écran est toujours cohérent.
import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import {
  initialiserBase, listerPeriode, ajouterEcriture as dbAjouter,
  modifierEcriture as dbModifier, supprimerEcriture as dbSupprimer,
} from '../donnees/baseDeDonnees';
import { chargerOuverture, definirOuverture, retablirReportAutomatique } from '../donnees/ouvertures';
import { plageDuMois } from '../logique/dates';
import { etatInitial, reducer } from './etat';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [etat, dispatch] = useReducer(reducer, etatInitial);
  const courant = useRef(etat);          // toujours l'état le plus récent (pas de valeur périmée)
  courant.current = etat;
  const numeroChargement = useRef(0);    // ignore les réponses d'un chargement dépassé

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

    return {
      demarrer: async () => {
        try {
          await initialiserBase();
          dispatch({ type: 'PRET' });
          await rechargerMoisCourant();
        } catch (e) {
          dispatch({ type: 'ERREUR_INIT', message: e.message });
        }
      },
      changerMois: async (annee, mois) => {
        dispatch({ type: 'MOIS', annee, mois });
        await charger(annee, mois);
      },
      rechercher: (texte) => dispatch({ type: 'RECHERCHE', recherche: texte }),
      ajouterEcriture: async (valeurs) => { await dbAjouter(valeurs); await afficherMoisDe(valeurs.dateIso); },
      modifierEcriture: async (id, valeurs) => { await dbModifier(id, valeurs); await afficherMoisDe(valeurs.dateIso); },
      supprimerEcriture: async (id) => { await dbSupprimer(id); await rechargerMoisCourant(); },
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
