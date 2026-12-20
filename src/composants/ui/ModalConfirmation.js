// ModalConfirmation.js - "Êtes-vous sûr ?" (avant une suppression).
import React from 'react';
import { View, Text, Modal, StyleSheet } from 'react-native';
import { radius, spacing } from '../../config/theme';
import { useStyles } from '../../store/ThemeProvider';
import { Bouton } from './Bouton';

const creerStyles = (c) => StyleSheet.create({
  fond: { flex: 1, backgroundColor: c.overlay, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  boite: { width: '100%', maxWidth: 360, backgroundColor: c.surface, borderRadius: radius.xl, padding: spacing.xl, borderWidth: 1, borderColor: c.border },
  titre: { color: c.text, fontSize: 19, fontWeight: '800', marginBottom: spacing.sm },
  message: { color: c.textMuted, fontSize: 15, lineHeight: 21, marginBottom: spacing.lg },
  boutons: { flexDirection: 'row', gap: spacing.sm },
  bouton: { flex: 1 },
});

export const ModalConfirmation = ({ visible, titre, message, libelleConfirmer = 'Confirmer', onConfirmer, onAnnuler }) => {
  const { styles } = useStyles(creerStyles);
  return (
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
};
