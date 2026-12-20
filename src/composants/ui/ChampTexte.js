// ChampTexte.js - Champ de saisie : étiquette, bordure colorée au focus, message d'erreur, aide.
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { radius, spacing } from '../../config/theme';
import { useStyles } from '../../store/ThemeProvider';

const creerStyles = (c) => StyleSheet.create({
  champ: { marginBottom: spacing.lg },
  libelle: { color: c.text, fontSize: 14, fontWeight: '700', marginBottom: 6 },
  saisie: {
    backgroundColor: c.surface, color: c.text, fontSize: 17,
    borderRadius: radius.md, borderWidth: 1.5, borderColor: c.borderLight,
    paddingHorizontal: spacing.md, paddingVertical: 13,
  },
  grand: { fontSize: 32, fontWeight: '800', textAlign: 'center', paddingVertical: 16, borderRadius: radius.lg },
  saisieErreur: { borderColor: c.depense },
  erreur: { color: c.depense, fontSize: 13, fontWeight: '600', marginTop: 5 },
  aide: { color: c.textMuted, fontSize: 13, marginTop: 5 },
});

export const ChampTexte = ({ libelle, erreur, aide, style, grand, couleur, ...proprietes }) => {
  const { c, styles } = useStyles(creerStyles);
  const [focus, setFocus] = useState(false);
  return (
    <View style={[styles.champ, style]}>
      {libelle ? <Text style={styles.libelle}>{libelle}</Text> : null}
      <TextInput
        placeholderTextColor={c.textFaint}
        selectionColor={couleur || c.accent}
        {...proprietes}
        onFocus={(e) => { setFocus(true); if (proprietes.onFocus) proprietes.onFocus(e); }}
        onBlur={(e) => { setFocus(false); if (proprietes.onBlur) proprietes.onBlur(e); }}
        style={[
          styles.saisie, grand && styles.grand, grand && couleur && { color: couleur },
          focus && { borderColor: couleur || c.accent }, erreur && styles.saisieErreur,
          proprietes.editable === false && { opacity: 0.5 },
        ]}
      />
      {erreur ? <Text style={styles.erreur}>{erreur}</Text> : aide ? <Text style={styles.aide}>{aide}</Text> : null}
    </View>
  );
};
