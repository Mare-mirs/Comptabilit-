// EcranLivre.js - Écran « Écritures » : recherche, filtre recettes/dépenses et liste complète du mois.
import React, { useMemo, useState } from 'react';
import { filtrerLignes } from '../logique/recherche';
import { useAppli } from '../store/AppProvider';
import ListeEcritures from '../composants/liste/ListeEcritures';

export default function EcranLivre({ calcul, onModifier }) {
  const { etat, actions } = useAppli();
  const [filtre, setFiltre] = useState('tous'); // 'tous' | 'recette' | 'depense'

  // La recherche et le filtre ne changent que l'affichage, jamais les calculs
  const lignes = useMemo(() => {
    const trouvees = filtrerLignes(calcul.lignes, etat.recherche);
    if (filtre === 'tous') return trouvees;
    return trouvees.filter((l) => (filtre === 'recette' ? l.sens === 1 : l.sens === -1));
  }, [calcul.lignes, etat.recherche, filtre]);

  return (
    <ListeEcritures
      lignes={lignes}
      nombreTotal={calcul.lignes.length}
      recherche={etat.recherche}
      onRecherche={actions.rechercher}
      filtre={filtre}
      onFiltre={setFiltre}
      onModifier={onModifier}
      onSupprimer={actions.supprimerEcriture}
    />
  );
}
