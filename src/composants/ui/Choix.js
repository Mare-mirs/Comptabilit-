// Choix.js - Grandes cartes à toucher (icône + texte), pour les choix importants du formulaire.
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { radius, spacing } from '../../config/theme';
import { useStyles } from '../../store/ThemeProvider';

const creerStyles = (c) => StyleSheet.create({
  conteneur: { marginBottom: spacing.lg },
  libelle: { color: c.text, fontSize: 14, fontWeight: '700', marginBottom: 6 },
  rangee: { flexDirection: 'row', gap: spacing.sm },
  carte: {
    flex: 1, minHeight: 76, borderRadius: radius.lg, borderWidth: 2, borderColor: c.borderLight,
    backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm, paddingHorizontal: 4,
  },
  icone: { fontSize: 24, marginBottom: 2 },
  texte: { color: c.textMuted, fontSize: 14, fontWeight: '800', textAlign: 'center' },
});

export const Choix = ({ options, valeur, onChange, libelle }) => {
  const { c, styles } = useStyles(creerStyles);
  return (
    <View style={styles.conteneur}>
      {libelle ? <Text style={styles.libelle}>{libelle}</Text> : null}
      <View style={styles.rangee}>
        {options.map((o) => {
          const actif = o.valeur === valeur;
          return (
            <TouchableOpacity
              key={o.valeur}
              onPress={() => onChange(o.valeur)}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityState={{ selected: actif }}
              accessibilityLabel={o.libelle}
              style={[styles.carte, actif && { backgroundColor: o.couleur, borderColor: o.couleur }]}
            >
              <Text style={styles.icone}>{o.icone}</Text>
              <Text style={[styles.texte, actif && { color: c.blanc }]}>{o.libelle}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};
