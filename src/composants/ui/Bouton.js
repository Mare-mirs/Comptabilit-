// Bouton.js - Bouton standard. Variantes : primaire, secondaire, danger, discret.
import React from 'react';
import { Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../config/theme';

const VARIANTES = {
  primaire: { fond: colors.accentFort, bordure: colors.accentFort, texte: colors.blanc },
  secondaire: { fond: 'transparent', bordure: colors.borderLight, texte: colors.text },
  danger: { fond: colors.depense, bordure: colors.depense, texte: colors.noir },
  discret: { fond: 'transparent', bordure: 'transparent', texte: colors.accent },
};

export const Bouton = ({ libelle, onPress, variante = 'primaire', petit, desactive, charge, style, icone }) => {
  const v = VARIANTES[variante];
  const inactif = desactive || charge;
  return (
    <TouchableOpacity
      onPress={inactif ? undefined : onPress}
      disabled={inactif}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      style={[styles.base, petit && styles.petit, { backgroundColor: v.fond, borderColor: v.bordure }, desactive && { opacity: 0.45 }, style]}
    >
      {charge
        ? <ActivityIndicator color={v.texte} />
        : <Text style={[styles.texte, petit && styles.textePetit, { color: v.texte }]}>{icone ? `${icone}  ${libelle}` : libelle}</Text>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: { minHeight: 48, borderRadius: radius.md, borderWidth: 1, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center' },
  petit: { minHeight: 36, paddingHorizontal: spacing.md, borderRadius: radius.sm },
  texte: { fontSize: 15, fontWeight: '700' },
  textePetit: { fontSize: 13 },
});
