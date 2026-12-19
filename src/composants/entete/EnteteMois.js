// EnteteMois.js - Bandeau du haut : nom de l'app + navigation de mois en mois.
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../config/theme';
import { ANNEE_MIN, ANNEE_MAX } from '../../config/constantes';
import { MOIS, TEXTES } from '../../config/textes';
import { moisPrecedent, moisSuivant } from '../../logique/dates';
import { useAppli } from '../../store/AppProvider';
import SelecteurPeriode from './SelecteurPeriode';

export default function EnteteMois() {
  const { etat, actions } = useAppli();
  const [selecteurOuvert, setSelecteurOuvert] = useState(false);
  const courant = { annee: etat.anneeCourante, mois: etat.moisCourant };
  const prec = moisPrecedent(courant);
  const suiv = moisSuivant(courant);

  const aller = (p) => actions.changerMois(p.annee, p.mois);

  return (
    <View style={styles.barre}>
      <View style={styles.marque}>
        <Text style={styles.logo}>📘</Text>
        <Text style={styles.nom}>{TEXTES.appNom}</Text>
        {etat.chargement ? <ActivityIndicator size="small" color={colors.accent} style={{ marginLeft: spacing.sm }} /> : null}
      </View>

      <View style={styles.navigation}>
        <TouchableOpacity style={styles.fleche} disabled={prec.annee < ANNEE_MIN} onPress={() => aller(prec)} accessibilityLabel="Mois précédent">
          <Text style={styles.flecheTexte}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.periode} onPress={() => setSelecteurOuvert(true)} activeOpacity={0.8} accessibilityLabel="Choisir la période">
          <Text style={styles.periodeTexte}>{MOIS[etat.moisCourant - 1]} {etat.anneeCourante}</Text>
          <Text style={styles.periodeFleche}> ▾</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.fleche} disabled={suiv.annee > ANNEE_MAX} onPress={() => aller(suiv)} accessibilityLabel="Mois suivant">
          <Text style={styles.flecheTexte}>›</Text>
        </TouchableOpacity>
      </View>

      <SelecteurPeriode
        visible={selecteurOuvert}
        annee={etat.anneeCourante}
        mois={etat.moisCourant}
        onChoisir={(annee, mois) => { setSelecteurOuvert(false); actions.changerMois(annee, mois); }}
        onFermer={() => setSelecteurOuvert(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  barre: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md },
  marque: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  logo: { fontSize: 18, marginRight: 6 },
  nom: { color: colors.textMuted, fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  navigation: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  fleche: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  flecheTexte: { color: colors.text, fontSize: 24, fontWeight: '700', marginTop: -2 },
  periode: { flex: 1, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  periodeTexte: { color: colors.text, fontSize: 17, fontWeight: '800' },
  periodeFleche: { color: colors.textMuted, fontSize: 14 },
});
