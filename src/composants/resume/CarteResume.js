// CarteResume.js - Tableau de bord du mois : grande carte « solde final » + 4 tuiles de couleur
// (caisse, banque, recettes, dépenses) + barre recettes/dépenses.
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { radius, spacing, chiffres } from '../../config/theme';
import { DEVISE } from '../../config/constantes';
import { MOIS } from '../../config/textes';
import { formaterMontant } from '../../logique/argent';
import { useStyles } from '../../store/ThemeProvider';

const creerStyles = (c) => StyleSheet.create({
  hero: { backgroundColor: c.accentFond, borderRadius: radius.xl, padding: spacing.xl, marginBottom: spacing.md },
  etiquette: { color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: '700' },
  ligneTotal: { flexDirection: 'row', alignItems: 'baseline', marginTop: 4 },
  total: { color: c.blanc, fontSize: 40, fontWeight: '900', flexShrink: 1 },
  devise: { color: 'rgba(255,255,255,0.85)', fontSize: 16, fontWeight: '800' },
  report: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, gap: spacing.sm },
  reportTexte: { color: 'rgba(255,255,255,0.9)', fontSize: 14, flex: 1 },
  pastille: { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3 },
  pastilleTexte: { color: c.blanc, fontSize: 12, fontWeight: '800' },
  lien: { color: c.blanc, fontSize: 14, fontWeight: '800', textDecorationLine: 'underline' },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tuile: { width: '48.5%', borderRadius: radius.lg, padding: spacing.lg },
  tuileLibelle: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '700' },
  tuileValeur: { color: c.blanc, fontSize: 22, fontWeight: '900', marginTop: 4 },
  barreFond: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', marginTop: spacing.md, backgroundColor: c.border },
  barreLegende: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  legende: { fontSize: 13, fontWeight: '700' },
});

const Tuile = ({ libelle, icone, valeur, fond, styles, negatif }) => (
  <View style={[styles.tuile, { backgroundColor: fond }]}>
    <Text style={styles.tuileLibelle}>{icone}  {libelle}</Text>
    <Text style={[styles.tuileValeur, chiffres, negatif && { opacity: 0.95 }]} numberOfLines={1} adjustsFontSizeToFit>{formaterMontant(valeur)}</Text>
  </View>
);

export default function CarteResume({ calcul, ouverture, mois, chargement, onModifierReport }) {
  const { c, styles } = useStyles(creerStyles);
  const { cloture, recettes, depenses } = calcul;
  const somme = recettes + depenses;
  const partRecettes = somme > 0 ? recettes / somme : 0.5;

  return (
    <View style={chargement ? { opacity: 0.6 } : null}>
      <View style={styles.hero}>
        <Text style={styles.etiquette}>Solde fin {MOIS[mois - 1].toLowerCase()}</Text>
        <View style={styles.ligneTotal}>
          <Text style={[styles.total, chiffres]} numberOfLines={1} adjustsFontSizeToFit>{formaterMontant(cloture.total)}</Text>
          <Text style={styles.devise}> {DEVISE}</Text>
        </View>
        <View style={styles.report}>
          <Text style={styles.reportTexte}>Report : {formaterMontant(ouverture.caisse + ouverture.banque)}</Text>
          <View style={styles.pastille}><Text style={styles.pastilleTexte}>{ouverture.manuel ? 'Saisi' : 'Auto'}</Text></View>
          <TouchableOpacity onPress={onModifierReport} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Modifier le report">
            <Text style={styles.lien}>Modifier</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.grille}>
        <Tuile styles={styles} libelle="Caisse" icone="💵" valeur={cloture.caisse} fond={c.fondCaisse} />
        <Tuile styles={styles} libelle="Banque" icone="🏦" valeur={cloture.banque} fond={c.fondBanque} />
        <Tuile styles={styles} libelle="Recettes" icone="▲" valeur={recettes} fond={c.fondRecette} />
        <Tuile styles={styles} libelle="Dépenses" icone="▼" valeur={depenses} fond={c.fondDepense} />
      </View>

      <View style={styles.barreFond}>
        <View style={{ flex: partRecettes, backgroundColor: c.fondRecette }} />
        <View style={{ flex: 1 - partRecettes, backgroundColor: c.fondDepense }} />
      </View>
      <View style={styles.barreLegende}>
        <Text style={[styles.legende, { color: c.recette }]}>Recettes {Math.round(partRecettes * 100)} %</Text>
        <Text style={[styles.legende, { color: c.depense }]}>Dépenses {Math.round((1 - partRecettes) * 100)} %</Text>
      </View>
    </View>
  );
}
