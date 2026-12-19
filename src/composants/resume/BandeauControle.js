// BandeauControle.js - Avertit quand quelque chose cloche (ventilation incohérente, caisse négative).
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../config/theme';
import { decrireControle } from '../../logique/calculs';

export default function BandeauControle({ controle }) {
  const messages = decrireControle(controle);
  if (messages.length === 0) return null;
  return (
    <View style={styles.boite}>
      {messages.map((m) => (
        <Text key={m.texte} style={[styles.texte, m.niveau === 'erreur' && { color: colors.depense }]}>⚠  {m.texte}</Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  boite: { backgroundColor: colors.alerteSoft, borderRadius: radius.md, borderWidth: 1, borderColor: colors.alerte + '55', padding: spacing.md, marginBottom: spacing.md, gap: 6 },
  texte: { color: colors.alerte, fontSize: 13, lineHeight: 18 },
});
