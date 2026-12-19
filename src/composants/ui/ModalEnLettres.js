// ModalEnLettres.js - Affiche un montant en chiffres puis en toutes lettres.
import React from 'react';
import { View, Text, Modal, StyleSheet } from 'react-native';
import { colors, radius, spacing, chiffres } from '../../config/theme';
import { DEVISE } from '../../config/constantes';
import { formaterMontant } from '../../logique/argent';
import { nombreEnLettres } from '../../logique/nombreEnLettres';
import { Bouton } from './Bouton';

export const ModalEnLettres = ({ visible, montant, titre, onFermer }) => (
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

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  boite: { width: '100%', maxWidth: 380, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xl, borderWidth: 1, borderColor: colors.border },
  titre: { color: colors.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  montant: { color: colors.text, fontSize: 28, fontWeight: '800', marginTop: spacing.sm },
  trait: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  lettres: { color: colors.text, fontSize: 16, lineHeight: 24, fontStyle: 'italic' },
});
