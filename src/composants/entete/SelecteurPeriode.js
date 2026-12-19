// SelecteurPeriode.js - Choix du mois et de l'année dans une seule fenêtre.
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../config/theme';
import { ANNEE_MIN, ANNEE_MAX } from '../../config/constantes';
import { MOIS_COURTS } from '../../config/textes';
import { FeuilleModale } from '../ui';

export default function SelecteurPeriode({ visible, annee, mois, onChoisir, onFermer }) {
  const [anneeChoisie, setAnneeChoisie] = useState(annee);
  useEffect(() => { if (visible) setAnneeChoisie(annee); }, [visible, annee]);

  const aujourdhui = new Date();
  return (
    <FeuilleModale visible={visible} titre="Choisir la période" onClose={onFermer}>
      <View style={styles.annee}>
        <TouchableOpacity style={styles.fleche} disabled={anneeChoisie <= ANNEE_MIN} onPress={() => setAnneeChoisie((a) => a - 1)} accessibilityLabel="Année précédente">
          <Text style={styles.flecheTexte}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.anneeTexte}>{anneeChoisie}</Text>
        <TouchableOpacity style={styles.fleche} disabled={anneeChoisie >= ANNEE_MAX} onPress={() => setAnneeChoisie((a) => a + 1)} accessibilityLabel="Année suivante">
          <Text style={styles.flecheTexte}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.grille}>
        {MOIS_COURTS.map((nom, i) => {
          const actif = anneeChoisie === annee && i + 1 === mois;
          return (
            <TouchableOpacity key={nom} style={[styles.case, actif && styles.caseActive]} onPress={() => onChoisir(anneeChoisie, i + 1)} activeOpacity={0.8}>
              <Text style={[styles.caseTexte, actif && styles.caseTexteActif]}>{nom}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity style={styles.aujourdhui} onPress={() => onChoisir(aujourdhui.getFullYear(), aujourdhui.getMonth() + 1)}>
        <Text style={styles.aujourdhuiTexte}>Aller au mois en cours</Text>
      </TouchableOpacity>
    </FeuilleModale>
  );
}

const styles = StyleSheet.create({
  annee: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  fleche: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  flecheTexte: { color: colors.text, fontSize: 24, fontWeight: '700', marginTop: -2 },
  anneeTexte: { color: colors.text, fontSize: 24, fontWeight: '800' },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  case: {
    width: '31.5%', minHeight: 48, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center',
  },
  caseActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  caseTexte: { color: colors.textMuted, fontSize: 15, fontWeight: '700' },
  caseTexteActif: { color: colors.accent },
  aujourdhui: { alignSelf: 'center', marginTop: spacing.lg, padding: spacing.sm },
  aujourdhuiTexte: { color: colors.accent, fontSize: 14, fontWeight: '700' },
});
