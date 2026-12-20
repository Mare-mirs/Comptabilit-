// Segment.js - Choix rapide entre 2 ou 3 options. L'option choisie est pleine et colorée.
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { radius, spacing } from '../../config/theme';
import { useStyles } from '../../store/ThemeProvider';

const creerStyles = (c) => StyleSheet.create({
  conteneur: { marginBottom: spacing.md },
  libelle: { color: c.text, fontSize: 14, fontWeight: '700', marginBottom: 6 },
  rangee: { flexDirection: 'row', gap: spacing.sm },
  item: {
    flex: 1, minHeight: 46, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.borderLight,
    backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
  },
  texte: { color: c.textMuted, fontSize: 14, fontWeight: '700' },
});

export const Segment = ({ options, valeur, onChange, libelle, style }) => {
  const { c, styles } = useStyles(creerStyles);
  return (
    <View style={[styles.conteneur, style]}>
      {libelle ? <Text style={styles.libelle}>{libelle}</Text> : null}
      <View style={styles.rangee}>
        {options.map((o) => {
          const actif = o.valeur === valeur;
          const couleur = o.couleur || c.accentFond;
          return (
            <TouchableOpacity
              key={o.valeur}
              onPress={() => onChange(o.valeur)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={{ selected: actif }}
              style={[styles.item, actif && { backgroundColor: couleur, borderColor: couleur }]}
            >
              <Text style={[styles.texte, actif && { color: c.blanc }]}>{o.libelle}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};
