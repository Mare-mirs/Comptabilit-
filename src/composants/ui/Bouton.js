// Bouton.js - Bouton standard. Variantes : primaire, secondaire, danger, discret, contour. `couleur` remplace l'accent.
import React from 'react';
import { Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { radius, spacing } from '../../config/theme';
import { useStyles } from '../../store/ThemeProvider';

const creerStyles = () => StyleSheet.create({
  base: { minHeight: 52, borderRadius: radius.lg, borderWidth: 1.5, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center' },
  petit: { minHeight: 38, paddingHorizontal: spacing.md, borderRadius: radius.md },
  texte: { fontSize: 16, fontWeight: '800' },
  textePetit: { fontSize: 13 },
});

export const Bouton = ({ libelle, onPress, variante = 'primaire', couleur, petit, desactive, charge, style, icone }) => {
  const { c, styles } = useStyles(creerStyles);
  const principale = couleur || c.accentFond;
  const v = {
    primaire: { fond: principale, bordure: principale, texte: c.blanc },
    secondaire: { fond: c.surfaceAlt, bordure: c.borderLight, texte: c.text },
    danger: { fond: c.fondDepense, bordure: c.fondDepense, texte: c.blanc },
    discret: { fond: 'transparent', bordure: 'transparent', texte: couleur || c.accent },
    contour: { fond: 'transparent', bordure: couleur || c.accent, texte: couleur || c.accent },
  }[variante];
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
