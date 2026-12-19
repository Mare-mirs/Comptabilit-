// Segment.js - Choix rapide entre 2 ou 3 options (Recette / Dépense, Caisse / Banque / Partagé).
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../config/theme';

export const Segment = ({ options, valeur, onChange, libelle, style }) => (
  <View style={[styles.conteneur, style]}>
    {libelle ? <Text style={styles.libelle}>{libelle}</Text> : null}
    <View style={styles.rangee}>
      {options.map((o) => {
        const actif = o.valeur === valeur;
        const couleur = o.couleur || colors.accent;
        return (
          <TouchableOpacity
            key={o.valeur}
            onPress={() => onChange(o.valeur)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ selected: actif }}
            style={[styles.item, actif && { backgroundColor: couleur + '26', borderColor: couleur }]}
          >
            <Text style={[styles.texte, actif && { color: couleur }]}>{o.libelle}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  conteneur: { marginBottom: spacing.md },
  libelle: { color: colors.textMuted, fontSize: 12, fontWeight: '700', marginBottom: 6, letterSpacing: 0.4 },
  rangee: { flexDirection: 'row', gap: spacing.sm },
  item: {
    flex: 1, minHeight: 44, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center',
  },
  texte: { color: colors.textMuted, fontSize: 14, fontWeight: '700' },
});
