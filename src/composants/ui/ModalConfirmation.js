// ModalConfirmation.js - "Êtes-vous sûr ?" (avant une suppression).
import React from 'react';
import { View, Text, Modal, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../config/theme';
import { Bouton } from './Bouton';

export const ModalConfirmation = ({ visible, titre, message, libelleConfirmer = 'Confirmer', onConfirmer, onAnnuler }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onAnnuler}>
    <View style={styles.fond}>
      <View style={styles.boite}>
        <Text style={styles.titre}>{titre}</Text>
        <Text style={styles.message}>{message}</Text>
        <View style={styles.boutons}>
          <Bouton libelle="Annuler" variante="secondaire" onPress={onAnnuler} style={styles.bouton} />
          <Bouton libelle={libelleConfirmer} variante="danger" onPress={onConfirmer} style={styles.bouton} />
        </View>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  boite: { width: '100%', maxWidth: 360, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xl, borderWidth: 1, borderColor: colors.border },
  titre: { color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: spacing.sm },
  message: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginBottom: spacing.lg },
  boutons: { flexDirection: 'row', gap: spacing.sm },
  bouton: { flex: 1 },
});
