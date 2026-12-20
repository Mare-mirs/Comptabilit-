// FeuilleModale.js - Fenêtre qui monte du bas de l'écran. `couleur` teinte l'en-tête (texte blanc).
import React from 'react';
import { View, Text, Modal, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { radius, spacing } from '../../config/theme';
import { useStyles } from '../../store/ThemeProvider';

const creerStyles = (c) => StyleSheet.create({
  flex: { flex: 1 },
  fond: { flex: 1, backgroundColor: c.overlay, justifyContent: 'flex-end' },
  zoneFermer: { flex: 1 },
  feuille: { backgroundColor: c.bg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, maxHeight: '94%', overflow: 'hidden' },
  entete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingVertical: spacing.lg },
  titre: { fontSize: 19, fontWeight: '800', flex: 1 },
  fermer: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  fermerTexte: { fontSize: 15, fontWeight: '800' },
  contenu: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.lg },
  pied: { flexDirection: 'row', gap: spacing.sm, padding: spacing.lg, borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.surface },
});

export default function FeuilleModale({ visible, titre, onClose, children, pied, couleur }) {
  const { c, styles } = useStyles(creerStyles);
  const fondEntete = couleur || c.surface;
  const texteEntete = couleur ? c.blanc : c.text;
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.fond}>
          <TouchableOpacity style={styles.zoneFermer} activeOpacity={1} onPress={onClose} accessibilityLabel="Fermer" />
          <View style={styles.feuille}>
            <View style={[styles.entete, { backgroundColor: fondEntete }]}>
              <Text style={[styles.titre, { color: texteEntete }]}>{titre}</Text>
              <TouchableOpacity
                onPress={onClose}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                accessibilityLabel="Fermer"
                style={[styles.fermer, { backgroundColor: couleur ? 'rgba(255,255,255,0.22)' : c.surfaceAlt }]}
              >
                <Text style={[styles.fermerTexte, { color: texteEntete }]}>✕</Text>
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
