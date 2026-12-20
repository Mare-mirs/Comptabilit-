// BarreRecherche.js - Recherche dans les écritures du mois (libellé, n° de pièce, référence).
import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { radius, spacing } from '../../config/theme';
import { useStyles } from '../../store/ThemeProvider';

const creerStyles = (c) => StyleSheet.create({
  barre: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1.5, borderColor: c.borderLight, paddingHorizontal: spacing.md },
  loupe: { fontSize: 15, marginRight: spacing.sm },
  saisie: { flex: 1, color: c.text, fontSize: 16, paddingVertical: 12 },
  effacer: { color: c.textMuted, fontSize: 15, fontWeight: '800', paddingLeft: spacing.sm },
});

export default function BarreRecherche({ valeur, onChangeText }) {
  const { c, styles } = useStyles(creerStyles);
  return (
    <View style={styles.barre}>
      <Text style={styles.loupe}>🔍</Text>
      <TextInput
        value={valeur}
        onChangeText={onChangeText}
        placeholder="Rechercher libellé, n°, référence…"
        placeholderTextColor={c.textFaint}
        selectionColor={c.accent}
        autoCorrect={false}
        style={styles.saisie}
        returnKeyType="search"
      />
      {valeur.length > 0 ? (
        <TouchableOpacity onPress={() => onChangeText('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Effacer la recherche">
          <Text style={styles.effacer}>✕</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
