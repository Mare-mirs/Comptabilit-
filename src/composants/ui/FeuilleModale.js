// FeuilleModale.js - Fenêtre qui monte du bas de l'écran (formulaires, bilan, sélecteurs).
import React from 'react';
import { View, Text, Modal, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../config/theme';

export default function FeuilleModale({ visible, titre, onClose, children, pied }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.fond}>
          <TouchableOpacity style={styles.zoneFermer} activeOpacity={1} onPress={onClose} accessibilityLabel="Fermer" />
          <View style={styles.feuille}>
            <View style={styles.poignee} />
            <View style={styles.entete}>
              <Text style={styles.titre}>{titre}</Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }} accessibilityLabel="Fermer" style={styles.fermer}>
                <Text style={styles.fermerTexte}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
              {children}
            </ScrollView>
            {pied ? <View style={styles.pied}>{pied}</View> : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fond: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  zoneFermer: { flex: 1 },
  feuille: {
    backgroundColor: colors.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl,
    borderWidth: 1, borderColor: colors.border, maxHeight: '92%', paddingTop: spacing.sm,
  },
  poignee: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderLight, marginBottom: spacing.sm },
  entete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  titre: { color: colors.text, fontSize: 18, fontWeight: '800', flex: 1 },
  fermer: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  fermerTexte: { color: colors.textMuted, fontSize: 14, fontWeight: '700' },
  contenu: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.lg },
  pied: { flexDirection: 'row', gap: spacing.sm, padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border },
});
