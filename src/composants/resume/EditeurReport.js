// EditeurReport.js - Saisie manuelle du report (solde initial) du mois affiché.
import React, { useEffect, useState } from 'react';
import { Text, Alert, StyleSheet } from 'react-native';
import { colors, spacing } from '../../config/theme';
import { DEVISE } from '../../config/constantes';
import { MOIS } from '../../config/textes';
import { centimesVersSaisie, versCentimes } from '../../logique/argent';
import { validerOuverture } from '../../logique/validation';
import { useAppli } from '../../store/AppProvider';
import { Bouton, ChampTexte, FeuilleModale } from '../ui';

export default function EditeurReport({ visible, onClose }) {
  const { etat, actions } = useAppli();
  const [caisse, setCaisse] = useState('');
  const [banque, setBanque] = useState('');
  const [erreurs, setErreurs] = useState({});
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    if (visible) {
      setCaisse(centimesVersSaisie(versCentimes(etat.ouverture.caisse)));
      setBanque(centimesVersSaisie(versCentimes(etat.ouverture.banque)));
      setErreurs({});
    }
  }, [visible]);

  const executer = async (operation) => {
    setEnCours(true);
    try { await operation(); onClose(); }
    catch (e) { Alert.alert('Enregistrement impossible', e.message); }
    finally { setEnCours(false); }
  };

  const enregistrer = () => {
    const { erreurs: err, valeurs } = validerOuverture({ caisse, banque });
    setErreurs(err);
    if (valeurs) executer(() => actions.definirOuverture(valeurs.caisse, valeurs.banque));
  };

  return (
    <FeuilleModale
      visible={visible}
      titre={`Report de ${MOIS[etat.moisCourant - 1].toLowerCase()} ${etat.anneeCourante}`}
      onClose={onClose}
      pied={[
        <Bouton key="a" libelle="Annuler" variante="secondaire" onPress={onClose} style={{ flex: 1 }} />,
        <Bouton key="b" libelle="Enregistrer" onPress={enregistrer} charge={enCours} style={{ flex: 2 }} />,
      ]}
    >
      <Text style={styles.explication}>
        Le report est normalement automatique : c'est le solde final du mois précédent. Saisissez-le à la main uniquement pour le
        premier mois d'utilisation, ou pour recaler la caisse et la banque sur la réalité (relevé bancaire, comptage de caisse).
      </Text>
      <ChampTexte libelle={`CAISSE (${DEVISE})`} value={caisse} onChangeText={setCaisse} keyboardType="numbers-and-punctuation" erreur={erreurs.caisse} />
      <ChampTexte libelle={`BANQUE (${DEVISE})`} value={banque} onChangeText={setBanque} keyboardType="numbers-and-punctuation" erreur={erreurs.banque} />
      {etat.ouverture.manuel ? (
        <Bouton
          libelle="Revenir au report automatique"
          variante="discret"
          onPress={() => executer(() => actions.retablirReport())}
          style={{ marginTop: spacing.sm }}
        />
      ) : null}
    </FeuilleModale>
  );
}

const styles = StyleSheet.create({
  explication: { color: colors.textMuted, fontSize: 13, lineHeight: 19, marginBottom: spacing.lg },
});
