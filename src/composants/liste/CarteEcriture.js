// CarteEcriture.js - Une écriture : icône colorée, libellé, montant signé, ventilation, solde après l'écriture.
// Un appui ouvre les actions (modifier, supprimer, montant en lettres).
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { radius, spacing } from '../../config/theme';
import { isoVersAffichage } from '../../logique/dates';
import { formaterMontant } from '../../logique/argent';
import { useStyles } from '../../store/ThemeProvider';
import { Bouton, Montant } from '../ui';

const creerStyles = (c) => StyleSheet.create({
  carte: { flexDirection: 'row', backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1.5, borderColor: c.border, marginBottom: spacing.sm, padding: spacing.md, gap: spacing.md },
  icone: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  iconeTexte: { fontSize: 16, fontWeight: '900' },
  contenu: { flex: 1 },
  haut: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  libelle: { color: c.text, fontSize: 16, fontWeight: '700', flex: 1 },
  montant: { fontSize: 17, fontWeight: '900' },
  meta: { color: c.textMuted, fontSize: 13, marginTop: 2 },
  bas: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm, gap: spacing.sm },
  puces: { flexDirection: 'row', gap: 6, flexShrink: 1, flexWrap: 'wrap' },
  puce: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.full },
  puceTexte: { fontSize: 12, fontWeight: '800' },
  solde: { color: c.textMuted, fontSize: 12, fontVariant: ['tabular-nums'] },
  alerte: { color: c.alerte, fontSize: 13, marginTop: spacing.sm, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  action: { flex: 1, paddingHorizontal: 4 },
});

const Puce = ({ libelle, valeur, couleur, fond, styles }) => (
  <View style={[styles.puce, { backgroundColor: fond }]}>
    <Text style={[styles.puceTexte, { color: couleur }]}>{libelle} {formaterMontant(Math.abs(valeur))}</Text>
  </View>
);

export default function CarteEcriture({ ligne, selectionnee, onPress, onModifier, onSupprimer, onEnLettres }) {
  const { c, styles } = useStyles(creerStyles);
  const recette = ligne.sens === 1;
  const couleur = recette ? c.recette : c.depense;
  const meta = [isoVersAffichage(ligne.date), ligne.numero ? `N° ${ligne.numero}` : null, ligne.reference || null].filter(Boolean).join('  ·  ');

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[styles.carte, selectionnee && { borderColor: c.accent }]} accessibilityRole="button">
      <View style={[styles.icone, { backgroundColor: recette ? c.recetteSoft : c.depenseSoft }]}>
        <Text style={[styles.iconeTexte, { color: couleur }]}>{recette ? '▲' : '▼'}</Text>
      </View>
      <View style={styles.contenu}>
        <View style={styles.haut}>
          <Text style={styles.libelle} numberOfLines={selectionnee ? undefined : 2}>{ligne.libelle || '(sans libellé)'}</Text>
          <Montant valeur={ligne.sens * ligne.montant} couleur={couleur} signe style={styles.montant} />
        </View>
        <Text style={styles.meta} numberOfLines={1}>{meta}</Text>

        <View style={styles.bas}>
          <View style={styles.puces}>
            {ligne.mouvementCaisse !== 0 && <Puce styles={styles} libelle="Caisse" valeur={ligne.mouvementCaisse} couleur={c.caisse} fond={c.caisseSoft} />}
            {ligne.mouvementBanque !== 0 && <Puce styles={styles} libelle="Banque" valeur={ligne.mouvementBanque} couleur={c.banque} fond={c.banqueSoft} />}
          </View>
          <Text style={styles.solde}>Solde {formaterMontant(ligne.soldeTotal)}</Text>
        </View>

        {!ligne.coherent ? <Text style={styles.alerte}>⚠ Ventilation incohérente : modifiez puis enregistrez cette écriture.</Text> : null}

        {selectionnee ? (
          <View style={styles.actions}>
            <Bouton libelle="Modifier" variante="contour" petit onPress={onModifier} style={styles.action} />
            <Bouton libelle="En lettres" variante="contour" couleur={c.banque} petit onPress={onEnLettres} style={styles.action} />
            <Bouton libelle="Supprimer" variante="danger" petit onPress={onSupprimer} style={styles.action} />
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}
