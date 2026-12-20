// ModalEnLettres.js - Affiche un montant en chiffres puis en toutes lettres.
import React from 'react';
import { View, Text, Modal, StyleSheet } from 'react-native';
import { radius, spacing, chiffres } from '../../config/theme';
import { DEVISE } from '../../config/constantes';
import { formaterMontant } from '../../logique/argent';
import { nombreEnLettres } from '../../logique/nombreEnLettres';
import { useStyles } from '../../store/ThemeProvider';
import { Bouton } from './Bouton';

const creerStyles = (c) => StyleSheet.create({
  fond: { flex: 1, backgroundColor: c.overlay, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  boite: { width: '100%', maxWidth: 380, backgroundColor: c.surface, borderRadius: radius.xl, padding: spacing.xl, borderWidth: 1, borderColor: c.border },
  titre: { color: c.textMuted, fontSize: 14, fontWeight: '700' },
  montant: { color: c.accent, fontSize: 30, fontWeight: '800', marginTop: spacing.sm },
  trait: { height: 1, backgroundColor: c.border, marginVertical: spacing.md },
  lettres: { color: c.text, fontSize: 17, lineHeight: 25, fontStyle: 'italic' },
});

export const ModalEnLettres = ({ visible, montant, titre, onFermer }) => {
  const { styles } = useStyles(creerStyles);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onFermer}>
      <View style={styles.fond}>
        <View style={styles.boite}>
          <Text style={styles.titre}>{titre}</Text>
          <Text style={[styles.montant, chiffres]}>{formaterMontant(montant)} {DEVISE}</Text>
          <View style={styles.trait} />
          <Text style={styles.lettres}>{nombreEnLettres(montant)}</Text>
          <Bouton libelle="Fermer" variante="secondaire" onPress={onFermer} style={{ marginTop: spacing.lg }} />
        </View>
      </View>
    </Modal>
  );
};
