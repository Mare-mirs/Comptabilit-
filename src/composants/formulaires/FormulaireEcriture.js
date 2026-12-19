// FormulaireEcriture.js - Création ET modification d'une écriture (même formulaire, mêmes règles).
// Validation -> logique/validation.js ; répartition caisse/banque -> logique/ventilation.js.
import React, { useEffect, useState } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { colors, radius, spacing, chiffres } from '../../config/theme';
import {
  TYPE_RECETTE, TYPE_DEPENSE, VENTILATION_CAISSE, VENTILATION_BANQUE, VENTILATION_PARTAGE,
  DEVISE, LONGUEUR_MAX_LIBELLE, LONGUEUR_MAX_CHAMP,
} from '../../config/constantes';
import { aujourdhuiAffichage, isoVersAffichage, plageDuMois } from '../../logique/dates';
import { centimesVersSaisie, versCentimes, lireMontantEnCentimes, formaterMontantSigne, depuisCentimes } from '../../logique/argent';
import { repartirMontant, ventilationDepuisEcriture } from '../../logique/ventilation';
import { validerSaisieEcriture } from '../../logique/validation';
import { useAppli } from '../../store/AppProvider';
import { Bouton, ChampTexte, Segment, FeuilleModale } from '../ui';

// Nouvelle écriture : date du jour si elle est dans le mois affiché, sinon le 1er du mois affiché
const formulaireVide = (annee, mois) => {
  const auj = new Date();
  const dansLeMois = auj.getFullYear() === annee && auj.getMonth() + 1 === mois;
  return {
    date: dansLeMois ? aujourdhuiAffichage() : isoVersAffichage(plageDuMois(annee, mois).debut),
    numero: '', libelle: '', reference: '', typeOp: TYPE_RECETTE, montant: '',
    ventilation: VENTILATION_CAISSE, partCaisse: '',
  };
};

const formulaireDepuis = (e) => ({
  date: isoVersAffichage(e.date),
  numero: e.numero || '', libelle: e.libelle || '', reference: e.reference || '',
  typeOp: e.type_op === TYPE_RECETTE ? TYPE_RECETTE : TYPE_DEPENSE,
  montant: centimesVersSaisie(versCentimes(e.montant)),
  ...ventilationDepuisEcriture(e),
});

export default function FormulaireEcriture({ visible, ecriture, onClose }) {
  const { etat, actions } = useAppli();
  const [form, setForm] = useState(formulaireVide(etat.anneeCourante, etat.moisCourant));
  const [erreurs, setErreurs] = useState({});
  const [enCours, setEnCours] = useState(false);

  // À chaque ouverture : formulaire vide (nouvelle écriture) ou pré-rempli (modification)
  useEffect(() => {
    if (!visible) return;
    setForm(ecriture ? formulaireDepuis(ecriture) : formulaireVide(etat.anneeCourante, etat.moisCourant));
    setErreurs({});
  }, [visible, ecriture]);

  const changer = (cle, valeur) => {
    setForm((p) => ({ ...p, [cle]: valeur }));
    setErreurs((p) => ({ ...p, [cle]: null }));
  };

  const enregistrer = async () => {
    const { erreurs: err, valeurs } = validerSaisieEcriture(form);
    setErreurs(err);
    if (!valeurs) return;
    setEnCours(true);
    try {
      if (ecriture) await actions.modifierEcriture(ecriture.id, valeurs);
      else await actions.ajouterEcriture(valeurs);
      onClose();
    } catch (e) {
      Alert.alert('Enregistrement impossible', e.message);
    } finally {
      setEnCours(false);
    }
  };

  const estRecette = form.typeOp === TYPE_RECETTE;
  const couleurType = estRecette ? colors.recette : colors.depense;

  // Aperçu en direct de ce qui sera enregistré
  const montantC = lireMontantEnCentimes(form.montant);
  const partC = form.ventilation === VENTILATION_PARTAGE ? lireMontantEnCentimes(form.partCaisse) : 0;
  const apercuValide = montantC !== null && montantC > 0 && partC !== null &&
    (form.ventilation !== VENTILATION_PARTAGE || (partC > 0 && partC < montantC));
  const apercu = apercuValide
    ? repartirMontant({ typeOp: form.typeOp, montantCentimes: montantC, ventilation: form.ventilation, partCaisseCentimes: partC })
    : null;

  return (
    <FeuilleModale
      visible={visible}
      titre={ecriture ? 'Modifier l\'écriture' : 'Nouvelle écriture'}
      onClose={onClose}
      pied={[
        <Bouton key="a" libelle="Annuler" variante="secondaire" onPress={onClose} style={{ flex: 1 }} />,
        <Bouton key="b" libelle={ecriture ? 'Enregistrer les modifications' : 'Enregistrer'} onPress={enregistrer} charge={enCours} style={{ flex: 2 }} />,
      ]}
    >
      <Segment
        options={[{ valeur: TYPE_RECETTE, libelle: '▲ Recette', couleur: colors.recette }, { valeur: TYPE_DEPENSE, libelle: '▼ Dépense', couleur: colors.depense }]}
        valeur={form.typeOp}
        onChange={(v) => changer('typeOp', v)}
      />

      <ChampTexte
        libelle={`MONTANT (${DEVISE})`}
        value={form.montant}
        onChangeText={(v) => changer('montant', v)}
        keyboardType="decimal-pad"
        placeholder="0"
        erreur={erreurs.montant}
        style={styles.montant}
      />

      <ChampTexte
        libelle="LIBELLÉ"
        value={form.libelle}
        onChangeText={(v) => changer('libelle', v)}
        placeholder="Description de l'opération"
        maxLength={LONGUEUR_MAX_LIBELLE}
        erreur={erreurs.libelle}
      />

      <View style={styles.rangee}>
        <ChampTexte libelle="DATE" value={form.date} onChangeText={(v) => changer('date', v)} placeholder="jj/mm/aaaa" keyboardType="numbers-and-punctuation" erreur={erreurs.date} style={styles.moitie} />
        <ChampTexte libelle="N° PIÈCE" value={form.numero} onChangeText={(v) => changer('numero', v)} placeholder="001" maxLength={LONGUEUR_MAX_CHAMP} erreur={erreurs.numero} style={styles.moitie} />
      </View>

      <ChampTexte libelle="RÉFÉRENCE (facultatif)" value={form.reference} onChangeText={(v) => changer('reference', v)} placeholder="FAC-2026-001" maxLength={LONGUEUR_MAX_CHAMP} erreur={erreurs.reference} />

      <Segment
        libelle="PAYÉ / ENCAISSÉ PAR"
        options={[
          { valeur: VENTILATION_CAISSE, libelle: 'Caisse', couleur: colors.caisse },
          { valeur: VENTILATION_BANQUE, libelle: 'Banque', couleur: colors.banque },
          { valeur: VENTILATION_PARTAGE, libelle: 'Les deux', couleur: colors.accent },
        ]}
        valeur={form.ventilation}
        onChange={(v) => changer('ventilation', v)}
      />

      {form.ventilation === VENTILATION_PARTAGE ? (
        <ChampTexte
          libelle={`PART EN CAISSE (${DEVISE})`}
          value={form.partCaisse}
          onChangeText={(v) => changer('partCaisse', v)}
          keyboardType="decimal-pad"
          placeholder="0"
          erreur={erreurs.partCaisse}
          aide="Le reste va automatiquement en banque."
        />
      ) : null}

      <View style={[styles.apercu, { borderColor: couleurType + '55' }]}>
        <Text style={[styles.apercuTitre, { color: couleurType }]}>{estRecette ? 'RECETTE' : 'DÉPENSE'} · ce qui sera enregistré</Text>
        {apercu ? (
          <View style={styles.apercuLignes}>
            {apercu.caisse !== 0 && <Text style={[styles.apercuTexte, chiffres]}>Caisse  <Text style={{ color: colors.caisse }}>{formaterMontantSigne(depuisCentimes(apercu.caisse))}</Text></Text>}
            {apercu.banque !== 0 && <Text style={[styles.apercuTexte, chiffres]}>Banque  <Text style={{ color: colors.banque }}>{formaterMontantSigne(depuisCentimes(apercu.banque))}</Text></Text>}
          </View>
        ) : <Text style={styles.apercuAttente}>Saisissez un montant valide.</Text>}
      </View>
    </FeuilleModale>
  );
}

const styles = StyleSheet.create({
  montant: { marginTop: spacing.xs },
  rangee: { flexDirection: 'row', gap: spacing.sm },
  moitie: { flex: 1 },
  apercu: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, backgroundColor: colors.surfaceAlt, marginTop: spacing.xs },
  apercuTitre: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  apercuLignes: { flexDirection: 'row', gap: spacing.xl, marginTop: 6 },
  apercuTexte: { color: colors.textMuted, fontSize: 15, fontWeight: '700' },
  apercuAttente: { color: colors.textFaint, fontSize: 13, marginTop: 6 },
});
