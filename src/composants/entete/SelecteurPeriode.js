// SelecteurPeriode.js - Choix du mois et de l'année dans une seule fenêtre.
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { radius, spacing } from '../../config/theme';
import { ANNEE_MIN, ANNEE_MAX } from '../../config/constantes';
import { MOIS_COURTS } from '../../config/textes';
import { useStyles } from '../../store/ThemeProvider';
import { FeuilleModale } from '../ui';

const creerStyles = (c) => StyleSheet.create({
  annee: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  fleche: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' },
  flecheTexte: { color: c.text, fontSize: 26, fontWeight: '700', marginTop: -2 },
  anneeTexte: { color: c.text, fontSize: 28, fontWeight: '900' },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  case: { width: '31.5%', minHeight: 54, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.borderLight, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  caseTexte: { color: c.textMuted, fontSize: 16, fontWeight: '800' },
  aujourdhui: { alignSelf: 'center', marginTop: spacing.lg, padding: spacing.sm },
  aujourdhuiTexte: { color: c.accent, fontSize: 15, fontWeight: '800' },
});

export default function SelecteurPeriode({ visible, annee, mois, onChoisir, onFermer }) {
  const { c, styles } = useStyles(creerStyles);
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
            <TouchableOpacity key={nom} style={[styles.case, actif && { backgroundColor: c.accentFond, borderColor: c.accentFond }]} onPress={() => onChoisir(anneeChoisie, i + 1)} activeOpacity={0.8}>
              <Text style={[styles.caseTexte, actif && { color: c.blanc }]}>{nom}</Text>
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
