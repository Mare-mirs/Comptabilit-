// EcranLivre.js - Écran principal : en-tête, résumé, liste des écritures, barre d'actions.
import React, { useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../config/theme';
import { useAppli } from '../store/AppProvider';
import { calculerLivre } from '../logique/calculs';
import { filtrerLignes } from '../logique/recherche';
import { Bouton } from '../composants/ui';
import EnteteMois from '../composants/entete/EnteteMois';
import CarteResume from '../composants/resume/CarteResume';
import BandeauControle from '../composants/resume/BandeauControle';
import EditeurReport from '../composants/resume/EditeurReport';
import ListeEcritures from '../composants/liste/ListeEcritures';
import FormulaireEcriture from '../composants/formulaires/FormulaireEcriture';
import EcranBilan from './EcranBilan';

export default function EcranLivre() {
  const { etat, actions } = useAppli();
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [ecritureEnEdition, setEcritureEnEdition] = useState(null);
  const [bilanOuvert, setBilanOuvert] = useState(false);
  const [reportOuvert, setReportOuvert] = useState(false);

  // Soldes cumulés et totaux : toujours calculés sur TOUTES les écritures du mois
  const calcul = useMemo(
    () => calculerLivre({ ecritures: etat.ecritures, ouverture: etat.ouverture }),
    [etat.ecritures, etat.ouverture]
  );
  // La recherche ne filtre que l'affichage, jamais les calculs
  const lignesAffichees = useMemo(() => filtrerLignes(calcul.lignes, etat.recherche), [calcul.lignes, etat.recherche]);

  const ouvrirNouvelle = () => { setEcritureEnEdition(null); setFormulaireOuvert(true); };
  const ouvrirModification = (ligne) => { setEcritureEnEdition(ligne); setFormulaireOuvert(true); };

  const entete = (
    <View>
      <CarteResume
        calcul={calcul}
        ouverture={etat.ouverture}
        mois={etat.moisCourant}
        chargement={etat.chargement}
        onModifierReport={() => setReportOuvert(true)}
      />
      <BandeauControle controle={calcul.controle} />
    </View>
  );

  return (
    <SafeAreaView style={styles.racine}>
      <EnteteMois />
      <ListeEcritures
        lignes={lignesAffichees}
        nombreTotal={calcul.lignes.length}
        entete={entete}
        recherche={etat.recherche}
        onRecherche={actions.rechercher}
        onModifier={ouvrirModification}
        onSupprimer={actions.supprimerEcriture}
      />

      <View style={styles.barreActions}>
        <Bouton libelle="Bilan" icone="📊" variante="secondaire" onPress={() => setBilanOuvert(true)} style={styles.boutonBilan} />
        <Bouton libelle="Nouvelle écriture" icone="＋" onPress={ouvrirNouvelle} style={styles.boutonNouvelle} />
      </View>

      <FormulaireEcriture visible={formulaireOuvert} ecriture={ecritureEnEdition} onClose={() => setFormulaireOuvert(false)} />
      <EditeurReport visible={reportOuvert} onClose={() => setReportOuvert(false)} />
      <EcranBilan visible={bilanOuvert} onClose={() => setBilanOuvert(false)} calcul={calcul} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  racine: { flex: 1, backgroundColor: colors.bg },
  barreActions: {
    flexDirection: 'row', gap: spacing.sm, padding: spacing.lg, paddingTop: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg,
  },
  boutonBilan: { flex: 1 },
  boutonNouvelle: { flex: 2 },
});
