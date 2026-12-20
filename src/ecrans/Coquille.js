// Coquille.js - Structure de l'app : en-tête coloré, écran actif, bouton ＋, barre d'onglets (4 écrans).
import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, spacing } from '../config/theme';
import { useAppli } from '../store/AppProvider';
import { useStyles } from '../store/ThemeProvider';
import { calculerLivre } from '../logique/calculs';
import EnteteMois from '../composants/entete/EnteteMois';
import EditeurReport from '../composants/resume/EditeurReport';
import FormulaireEcriture from '../composants/formulaires/FormulaireEcriture';
import EcranAccueil from './EcranAccueil';
import EcranLivre from './EcranLivre';
import EcranBilan from './EcranBilan';
import EcranReglages from './EcranReglages';

const creerStyles = (c) => StyleSheet.create({
  racine: { flex: 1, backgroundColor: c.bg },
  contenu: { flex: 1 },
  fab: {
    position: 'absolute', right: spacing.lg, bottom: spacing.lg, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.xl, height: 56, borderRadius: 28, backgroundColor: c.fondRecette,
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 8,
  },
  fabTexte: { color: c.blanc, fontSize: 16, fontWeight: '900', marginLeft: 8 },
  fabPlus: { color: c.blanc, fontSize: 26, fontWeight: '700', marginTop: -2 },
  barre: { flexDirection: 'row', backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.border, paddingTop: spacing.sm, paddingHorizontal: spacing.sm },
  onglet: { flex: 1, alignItems: 'center', paddingVertical: 6 },
  ongletPastille: { paddingHorizontal: 18, paddingVertical: 5, borderRadius: radius.full, marginBottom: 2 },
  ongletIcone: { fontSize: 20 },
  ongletTexte: { fontSize: 12, fontWeight: '800' },
});

export default function Coquille() {
  const { etat } = useAppli();
  const { c, styles } = useStyles(creerStyles);
  const insets = useSafeAreaInsets();
  const [onglet, setOnglet] = useState('accueil');
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [ecritureEnEdition, setEcritureEnEdition] = useState(null);
  const [reportOuvert, setReportOuvert] = useState(false);

  // Soldes cumulés et totaux : toujours calculés sur TOUTES les écritures du mois
  const calcul = useMemo(
    () => calculerLivre({ ecritures: etat.ecritures, ouverture: etat.ouverture }),
    [etat.ecritures, etat.ouverture]
  );

  const ouvrirNouvelle = () => { setEcritureEnEdition(null); setFormulaireOuvert(true); };
  const ouvrirModification = (ligne) => { setEcritureEnEdition(ligne); setFormulaireOuvert(true); };

  const onglets = [
    { id: 'accueil', libelle: 'Accueil', icone: '🏠', couleur: c.ongletAccueil },
    { id: 'ecritures', libelle: 'Écritures', icone: '📒', couleur: c.ongletEcritures },
    { id: 'bilan', libelle: 'Bilan', icone: '📊', couleur: c.ongletBilan },
    { id: 'reglages', libelle: 'Réglages', icone: '⚙️', couleur: c.ongletReglages },
  ];
  const afficheBouton = onglet === 'accueil' || onglet === 'ecritures';

  return (
    <View style={styles.racine}>
      <EnteteMois titre="Réglages" afficherMois={onglet !== 'reglages'} />

      <View style={styles.contenu}>
        {onglet === 'accueil' && <EcranAccueil calcul={calcul} onAller={setOnglet} onModifierReport={() => setReportOuvert(true)} onModifierEcriture={ouvrirModification} />}
        {onglet === 'ecritures' && <EcranLivre calcul={calcul} onModifier={ouvrirModification} />}
        {onglet === 'bilan' && <EcranBilan calcul={calcul} />}
        {onglet === 'reglages' && <EcranReglages />}

        {afficheBouton ? (
          <TouchableOpacity style={styles.fab} onPress={ouvrirNouvelle} activeOpacity={0.85} accessibilityRole="button" accessibilityLabel="Nouvelle écriture">
            <Text style={styles.fabPlus}>＋</Text>
            <Text style={styles.fabTexte}>Nouvelle écriture</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={[styles.barre, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
        {onglets.map((o) => {
          const actif = o.id === onglet;
          return (
            <TouchableOpacity key={o.id} style={styles.onglet} onPress={() => setOnglet(o.id)} activeOpacity={0.8} accessibilityRole="tab" accessibilityState={{ selected: actif }} accessibilityLabel={o.libelle}>
              <View style={[styles.ongletPastille, actif && { backgroundColor: `${o.couleur}2e` }]}>
                <Text style={[styles.ongletIcone, !actif && { opacity: 0.55 }]}>{o.icone}</Text>
              </View>
              <Text style={[styles.ongletTexte, { color: actif ? o.couleur : c.textMuted }]}>{o.libelle}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FormulaireEcriture visible={formulaireOuvert} ecriture={ecritureEnEdition} onClose={() => setFormulaireOuvert(false)} />
      <EditeurReport visible={reportOuvert} onClose={() => setReportOuvert(false)} />
    </View>
  );
}
