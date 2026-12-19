// ChampTexte.js - Champ de saisie : étiquette, message d'erreur, aide.
import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../config/theme';

export const ChampTexte = ({ libelle, erreur, aide, style, ...proprietes }) => (
  <View style={[styles.champ, style]}>
    {libelle ? <Text style={styles.libelle}>{libelle}</Text> : null}
    <TextInput
      placeholderTextColor={colors.textFaint}
      selectionColor={colors.accent}
      {...proprietes}
      style={[styles.saisie, erreur && styles.saisieErreur, proprietes.editable === false && { opacity: 0.5 }]}
    />
    {erreur ? <Text style={styles.erreur}>{erreur}</Text> : aide ? <Text style={styles.aide}>{aide}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  champ: { marginBottom: spacing.md },
  libelle: { color: colors.textMuted, fontSize: 12, fontWeight: '700', marginBottom: 6, letterSpacing: 0.4 },
  saisie: {
    backgroundColor: colors.surfaceAlt, color: colors.text, fontSize: 16,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: spacing.md, paddingVertical: 12,
  },
  saisieErreur: { borderColor: colors.depense },
  erreur: { color: colors.depense, fontSize: 12, marginTop: 4 },
  aide: { color: colors.textFaint, fontSize: 12, marginTop: 4 },
});
