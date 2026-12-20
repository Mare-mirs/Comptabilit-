// EnteteMois.js - Bandeau coloré du haut : nom de l'app, indicateur d'envoi et navigation de mois en mois.
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, spacing } from '../../config/theme';
import { ANNEE_MIN, ANNEE_MAX } from '../../config/constantes';
import { MOIS, TEXTES } from '../../config/textes';
import { moisPrecedent, moisSuivant } from '../../logique/dates';
import { useAppli } from '../../store/AppProvider';
import { useStyles } from '../../store/ThemeProvider';
import SelecteurPeriode from './SelecteurPeriode';

const BLANC_DOUX = 'rgba(255,255,255,0.2)';

const creerStyles = (c) => StyleSheet.create({
  barre: { backgroundColor: c.accentFond, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  marque: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md, minHeight: 28 },
  nom: { color: c.blanc, fontSize: 18, fontWeight: '900', letterSpacing: 2 },
  etat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pastille: { backgroundColor: BLANC_DOUX, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  pastilleTexte: { color: c.blanc, fontSize: 12, fontWeight: '800' },
  navigation: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  fleche: { width: 46, height: 46, borderRadius: radius.md, backgroundColor: BLANC_DOUX, alignItems: 'center', justifyContent: 'center' },
  flecheTexte: { color: c.blanc, fontSize: 28, fontWeight: '700', marginTop: -3 },
  periode: { flex: 1, height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: c.blanc },
  periodeTexte: { color: '#12182b', fontSize: 18, fontWeight: '900' },
  periodeFleche: { color: '#53607f', fontSize: 14 },
  titrePage: { color: c.blanc, fontSize: 26, fontWeight: '900' },
});

export default function EnteteMois({ titre, afficherMois = true }) {
  const { etat, actions } = useAppli();
  const insets = useSafeAreaInsets();
  const { styles } = useStyles(creerStyles);
  const [selecteurOuvert, setSelecteurOuvert] = useState(false);
  const courant = { annee: etat.anneeCourante, mois: etat.moisCourant };
  const prec = moisPrecedent(courant);
  const suiv = moisSuivant(courant);
  const aller = (p) => actions.changerMois(p.annee, p.mois);
  const attente = etat.synchro.enAttente;

  return (
    <View style={[styles.barre, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.marque}>
        <Text style={styles.nom}>{TEXTES.appNom}</Text>
        <View style={styles.etat}>
          {etat.chargement || etat.synchro.enCours ? <ActivityIndicator size="small" color="#ffffff" /> : null}
          {attente > 0 ? <View style={styles.pastille}><Text style={styles.pastilleTexte}>☁ {attente} à envoyer</Text></View> : null}
        </View>
      </View>

      {afficherMois ? (
        <View style={styles.navigation}>
          <TouchableOpacity style={styles.fleche} disabled={prec.annee < ANNEE_MIN} onPress={() => aller(prec)} accessibilityLabel="Mois précédent">
            <Text style={styles.flecheTexte}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.periode} onPress={() => setSelecteurOuvert(true)} activeOpacity={0.85} accessibilityLabel="Choisir la période">
            <Text style={styles.periodeTexte}>{MOIS[etat.moisCourant - 1]} {etat.anneeCourante}</Text>
            <Text style={styles.periodeFleche}> ▾</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.fleche} disabled={suiv.annee > ANNEE_MAX} onPress={() => aller(suiv)} accessibilityLabel="Mois suivant">
            <Text style={styles.flecheTexte}>›</Text>
          </TouchableOpacity>
        </View>
      ) : <Text style={styles.titrePage}>{titre}</Text>}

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
