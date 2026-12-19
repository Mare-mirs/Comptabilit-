// CarteResume.js - Résumé du mois : solde final, caisse, banque, report, recettes, dépenses.
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, radius, spacing, chiffres } from '../../config/theme';
import { DEVISE } from '../../config/constantes';
import { MOIS } from '../../config/textes';
import { formaterMontant } from '../../logique/argent';
import { Montant } from '../ui';

const Compte = ({ libelle, valeur, couleur, fond }) => (
  <View style={[styles.compte, { backgroundColor: fond }]}>
    <Text style={[styles.compteLibelle, { color: couleur }]}>{libelle}</Text>
    <Montant valeur={valeur} couleur={valeur < 0 ? colors.depense : colors.text} style={styles.compteValeur} />
  </View>
);

export default function CarteResume({ calcul, ouverture, mois, chargement, onModifierReport }) {
  const { cloture, recettes, depenses } = calcul;
  return (
    <View style={[styles.carte, chargement && { opacity: 0.6 }]}>
      <Text style={styles.etiquette}>SOLDE FIN {MOIS[mois - 1].toUpperCase()}</Text>
      <View style={styles.ligneTotal}>
        <Text style={[styles.total, chiffres, cloture.total < 0 && { color: colors.depense }]} numberOfLines={1} adjustsFontSizeToFit>
          {formaterMontant(cloture.total)}
        </Text>
        <Text style={styles.devise}> {DEVISE}</Text>
      </View>

      <View style={styles.comptes}>
        <Compte libelle="CAISSE" valeur={cloture.caisse} couleur={colors.caisse} fond={colors.caisseSoft} />
        <Compte libelle="BANQUE" valeur={cloture.banque} couleur={colors.banque} fond={colors.banqueSoft} />
      </View>

      <View style={styles.separateur} />

      <View style={styles.ligne}>
        <Text style={styles.ligneLibelle}>Report</Text>
        <Montant valeur={ouverture.caisse + ouverture.banque} style={styles.ligneValeur} />
        <View style={[styles.pastille, ouverture.manuel && styles.pastilleManuelle]}>
          <Text style={[styles.pastilleTexte, ouverture.manuel && { color: colors.accent }]}>{ouverture.manuel ? 'Saisi' : 'Auto'}</Text>
        </View>
        <TouchableOpacity onPress={onModifierReport} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Modifier le report">
          <Text style={styles.lien}>Modifier</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.ligne}>
        <Text style={styles.ligneLibelle}>Recettes</Text>
        <Montant valeur={recettes} couleur={colors.recette} signe style={styles.ligneValeur} />
      </View>
      <View style={styles.ligne}>
        <Text style={styles.ligneLibelle}>Dépenses</Text>
        <Montant valeur={-depenses} couleur={colors.depense} style={styles.ligneValeur} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, marginBottom: spacing.md },
  etiquette: { color: colors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  ligneTotal: { flexDirection: 'row', alignItems: 'baseline', marginTop: 4, marginBottom: spacing.md },
  total: { color: colors.text, fontSize: 36, fontWeight: '800', flexShrink: 1 },
  devise: { color: colors.textMuted, fontSize: 14, fontWeight: '700' },
  comptes: { flexDirection: 'row', gap: spacing.sm },
  compte: { flex: 1, borderRadius: radius.md, padding: spacing.md },
  compteLibelle: { fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 2 },
  compteValeur: { fontSize: 18, fontWeight: '700' },
  separateur: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  ligne: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, gap: spacing.sm },
  ligneLibelle: { color: colors.textMuted, fontSize: 14, flex: 1 },
  ligneValeur: { fontSize: 14, fontWeight: '600' },
  pastille: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.surfaceAlt },
  pastilleManuelle: { backgroundColor: colors.accentSoft },
  pastilleTexte: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  lien: { color: colors.accent, fontSize: 13, fontWeight: '700' },
});
