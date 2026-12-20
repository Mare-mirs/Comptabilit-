// BandeauControle.js - Avertit quand quelque chose cloche (ventilation incohérente, caisse négative).
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { radius, spacing } from '../../config/theme';
import { decrireControle } from '../../logique/calculs';
import { useStyles } from '../../store/ThemeProvider';

const creerStyles = (c) => StyleSheet.create({
  boite: { backgroundColor: c.alerteSoft, borderRadius: radius.md, borderWidth: 1, borderColor: `${c.alerte}66`, padding: spacing.md, marginTop: spacing.md, gap: 6 },
  texte: { color: c.alerte, fontSize: 14, lineHeight: 19, fontWeight: '600' },
});

export default function BandeauControle({ controle }) {
  const { c, styles } = useStyles(creerStyles);
  const messages = decrireControle(controle);
  if (messages.length === 0) return null;
  return (
    <View style={styles.boite}>
      {messages.map((m) => (
        <Text key={m.texte} style={[styles.texte, m.niveau === 'erreur' && { color: c.depense }]}>⚠  {m.texte}</Text>
      ))}
    </View>
  );
}
