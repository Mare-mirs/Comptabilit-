// CarteEcriture.js - Une écriture : date, libellé, montant signé, ventilation, solde après l'écriture.
// Un appui ouvre les actions (modifier, supprimer, montant en lettres).
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../config/theme';
import { isoVersAffichage } from '../../logique/dates';
import { formaterMontant } from '../../logique/argent';
import { Bouton, Montant } from '../ui';

const Puce = ({ libelle, valeur, couleur, fond }) => (
  <View style={[styles.puce, { backgroundColor: fond }]}>
    <Text style={[styles.puceTexte, { color: couleur }]}>{libelle} {formaterMontant(Math.abs(valeur))}</Text>
  </View>
);

export default function CarteEcriture({ ligne, selectionnee, onPress, onModifier, onSupprimer, onEnLettres }) {
  const couleur = ligne.sens === 1 ? colors.recette : colors.depense;
  const meta = [isoVersAffichage(ligne.date), ligne.numero ? `N° ${ligne.numero}` : null, ligne.reference || null].filter(Boolean).join('  ·  ');

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[styles.carte, selectionnee && styles.carteSelectionnee]} accessibilityRole="button">
      <View style={[styles.barre, { backgroundColor: couleur }]} />
      <View style={styles.contenu}>
        <View style={styles.haut}>
          <Text style={styles.meta} numberOfLines={1}>{meta}</Text>
          <Montant valeur={ligne.sens * ligne.montant} couleur={couleur} signe style={styles.montant} />
        </View>
        <Text style={styles.libelle} numberOfLines={selectionnee ? undefined : 2}>{ligne.libelle || '(sans libellé)'}</Text>

        <View style={styles.bas}>
          <View style={styles.puces}>
            {ligne.mouvementCaisse !== 0 && <Puce libelle="Caisse" valeur={ligne.mouvementCaisse} couleur={colors.caisse} fond={colors.caisseSoft} />}
            {ligne.mouvementBanque !== 0 && <Puce libelle="Banque" valeur={ligne.mouvementBanque} couleur={colors.banque} fond={colors.banqueSoft} />}
          </View>
          <Text style={styles.solde}>Solde {formaterMontant(ligne.soldeTotal)}</Text>
        </View>

        {!ligne.coherent ? <Text style={styles.alerte}>⚠ Ventilation incohérente : modifiez puis enregistrez cette écriture.</Text> : null}

        {selectionnee ? (
          <View style={styles.actions}>
            <Bouton libelle="Modifier" variante="secondaire" petit onPress={onModifier} style={styles.action} />
            <Bouton libelle="En lettres" variante="secondaire" petit onPress={onEnLettres} style={styles.action} />
            <Bouton libelle="Supprimer" variante="danger" petit onPress={onSupprimer} style={styles.action} />
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  carte: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm, overflow: 'hidden' },
  carteSelectionnee: { borderColor: colors.accent, backgroundColor: colors.surfaceAlt },
  barre: { width: 4 },
  contenu: { flex: 1, padding: spacing.md },
  haut: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  meta: { color: colors.textMuted, fontSize: 12, flex: 1 },
  montant: { fontSize: 16, fontWeight: '800' },
  libelle: { color: colors.text, fontSize: 15, fontWeight: '600', marginTop: 4 },
  bas: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm, gap: spacing.sm },
  puces: { flexDirection: 'row', gap: 6, flexShrink: 1, flexWrap: 'wrap' },
  puce: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  puceTexte: { fontSize: 11, fontWeight: '700' },
  solde: { color: colors.textFaint, fontSize: 12, fontVariant: ['tabular-nums'] },
  alerte: { color: colors.alerte, fontSize: 12, marginTop: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  action: { flex: 1, paddingHorizontal: 4 },
});
