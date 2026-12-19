// BarreRecherche.js - Recherche dans les écritures du mois (libellé, n° de pièce, référence).
import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../config/theme';

export default function BarreRecherche({ valeur, onChangeText }) {
  return (
    <View style={styles.barre}>
      <Text style={styles.loupe}>🔍</Text>
      <TextInput
        value={valeur}
        onChangeText={onChangeText}
        placeholder="Rechercher libellé, n°, référence…"
        placeholderTextColor={colors.textFaint}
        selectionColor={colors.accent}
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

const styles = StyleSheet.create({
  barre: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  loupe: { fontSize: 14, marginRight: spacing.sm },
  saisie: { flex: 1, color: colors.text, fontSize: 15, paddingVertical: 11 },
  effacer: { color: colors.textMuted, fontSize: 14, fontWeight: '700', paddingLeft: spacing.sm },
});
