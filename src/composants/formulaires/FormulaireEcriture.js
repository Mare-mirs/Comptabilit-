// FormulaireEcriture.js - Création ET modification d'une écriture (même formulaire, mêmes règles).
// Validation -> logique/validation.js ; répartition caisse/banque -> logique/ventilation.js.
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { radius, spacing, chiffres } from '../../config/theme';
import {
  TYPE_RECETTE, TYPE_DEPENSE, VENTILATION_CAISSE, VENTILATION_BANQUE, VENTILATION_PARTAGE,
  DEVISE, LONGUEUR_MAX_LIBELLE, LONGUEUR_MAX_CHAMP,
} from '../../config/constantes';
import { aujourdhuiAffichage, hierAffichage, isoVersAffichage, plageDuMois } from '../../logique/dates';
import { centimesVersSaisie, versCentimes, lireMontantEnCentimes, formaterMontantSigne, depuisCentimes } from '../../logique/argent';
import { repartirMontant, ventilationDepuisEcriture } from '../../logique/ventilation';
import { validerSaisieEcriture } from '../../logique/validation';
import { useAppli } from '../../store/AppProvider';
import { useStyles } from '../../store/ThemeProvider';
import { Bouton, ChampTexte, Choix, FeuilleModale } from '../ui';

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
  const { c, styles } = useStyles(creerStyles);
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
  const couleurType = estRecette ? c.fondRecette : c.fondDepense;
  const texteType = estRecette ? c.recette : c.depense;

  // Aperçu en direct de ce qui sera enregistré
  const montantC = lireMontantEnCentimes(form.montant);
  const partC = form.ventilation === VENTILATION_PARTAGE ? lireMontantEnCentimes(form.partCaisse) : 0;
  const apercuValide = montantC !== null && montantC > 0 && partC !== null &&
    (form.ventilation !== VENTILATION_PARTAGE || (partC > 0 && partC < montantC));
  const apercu = apercuValide
    ? repartirMontant({ typeOp: form.typeOp, montantCentimes: montantC, ventilation: form.ventilation, partCaisseCentimes: partC })
    : null;

  const dateAuj = aujourdhuiAffichage();
  const dateHier = hierAffichage();
  const Raccourci = ({ libelle, valeur }) => (
    <TouchableOpacity
      onPress={() => changer('date', valeur)}
      activeOpacity={0.8}
      style={[styles.raccourci, form.date === valeur && { backgroundColor: c.accentFond, borderColor: c.accentFond }]}
    >
      <Text style={[styles.raccourciTexte, form.date === valeur && { color: c.blanc }]}>{libelle}</Text>
    </TouchableOpacity>
  );

  return (
    <FeuilleModale
      visible={visible}
      titre={ecriture ? "Modifier l'écriture" : (estRecette ? 'Nouvelle recette' : 'Nouvelle dépense')}
      couleur={couleurType}
      onClose={onClose}
      pied={[
        <Bouton key="a" libelle="Annuler" variante="secondaire" onPress={onClose} style={{ flex: 1 }} />,
        <Bouton key="b" libelle={ecriture ? 'Enregistrer' : 'Ajouter'} couleur={couleurType} onPress={enregistrer} charge={enCours} style={{ flex: 2 }} />,
      ]}
    >
      <Choix
        libelle="Type d'opération"
        valeur={form.typeOp}
        onChange={(v) => changer('typeOp', v)}
        options={[
          { valeur: TYPE_RECETTE, libelle: 'Recette (entrée)', icone: '▲', couleur: c.fondRecette },
          { valeur: TYPE_DEPENSE, libelle: 'Dépense (sortie)', icone: '▼', couleur: c.fondDepense },
        ]}
      />

      <ChampTexte
        libelle={`Montant en ${DEVISE}`}
        value={form.montant}
        onChangeText={(v) => changer('montant', v)}
        keyboardType="decimal-pad"
        placeholder="0"
        erreur={erreurs.montant}
        grand
        couleur={texteType}
      />

      <ChampTexte
        libelle="Description"
        value={form.libelle}
        onChangeText={(v) => changer('libelle', v)}
        placeholder="Ex. Vente de marchandises, achat de fournitures…"
        maxLength={LONGUEUR_MAX_LIBELLE}
        erreur={erreurs.libelle}
      />

      <ChampTexte
        libelle="Date"
        value={form.date}
        onChangeText={(v) => changer('date', v)}
        placeholder="jj/mm/aaaa"
        keyboardType="numbers-and-punctuation"
        erreur={erreurs.date}
        style={styles.dateChamp}
      />
      <View style={styles.raccourcis}>
        <Raccourci libelle="Aujourd'hui" valeur={dateAuj} />
        <Raccourci libelle="Hier" valeur={dateHier} />
      </View>

      <Choix
        libelle="Payé / encaissé par"
        valeur={form.ventilation}
        onChange={(v) => changer('ventilation', v)}
        options={[
          { valeur: VENTILATION_CAISSE, libelle: 'Caisse', icone: '💵', couleur: c.fondCaisse },
          { valeur: VENTILATION_BANQUE, libelle: 'Banque', icone: '🏦', couleur: c.fondBanque },
          { valeur: VENTILATION_PARTAGE, libelle: 'Les deux', icone: '⚖️', couleur: c.accentFond },
        ]}
      />

      {form.ventilation === VENTILATION_PARTAGE ? (
        <ChampTexte
          libelle={`Part payée en caisse (${DEVISE})`}
          value={form.partCaisse}
          onChangeText={(v) => changer('partCaisse', v)}
          keyboardType="decimal-pad"
          placeholder="0"
          erreur={erreurs.partCaisse}
          aide="Le reste va automatiquement en banque."
        />
      ) : null}

      <View style={styles.rangee}>
        <ChampTexte libelle="N° de pièce" value={form.numero} onChangeText={(v) => changer('numero', v)} placeholder="001" maxLength={LONGUEUR_MAX_CHAMP} erreur={erreurs.numero} style={styles.moitie} />
        <ChampTexte libelle="Référence" value={form.reference} onChangeText={(v) => changer('reference', v)} placeholder="Facultatif" maxLength={LONGUEUR_MAX_CHAMP} erreur={erreurs.reference} style={styles.moitie} />
      </View>

      <View style={[styles.apercu, { borderColor: couleurType, backgroundColor: estRecette ? c.recetteSoft : c.depenseSoft }]}>
        <Text style={[styles.apercuTitre, { color: texteType }]}>{estRecette ? 'Recette' : 'Dépense'} · ce qui sera enregistré</Text>
        {apercu ? (
          <View style={styles.apercuLignes}>
            {apercu.caisse !== 0 && <Text style={[styles.apercuTexte, chiffres]}>💵 Caisse  <Text style={{ color: c.caisse }}>{formaterMontantSigne(depuisCentimes(apercu.caisse))}</Text></Text>}
            {apercu.banque !== 0 && <Text style={[styles.apercuTexte, chiffres]}>🏦 Banque  <Text style={{ color: c.banque }}>{formaterMontantSigne(depuisCentimes(apercu.banque))}</Text></Text>}
          </View>
        ) : <Text style={styles.apercuAttente}>Saisissez un montant valide.</Text>}
      </View>
    </FeuilleModale>
  );
}

const creerStyles = (c) => StyleSheet.create({
  rangee: { flexDirection: 'row', gap: spacing.sm },
  moitie: { flex: 1 },
  dateChamp: { marginBottom: spacing.sm },
  raccourcis: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  raccourci: { paddingHorizontal: spacing.lg, paddingVertical: 9, borderRadius: radius.full, borderWidth: 1.5, borderColor: c.borderLight, backgroundColor: c.surface },
  raccourciTexte: { color: c.textMuted, fontSize: 14, fontWeight: '800' },
  apercu: { borderWidth: 1.5, borderRadius: radius.lg, padding: spacing.md, marginTop: spacing.xs },
  apercuTitre: { fontSize: 14, fontWeight: '800' },
  apercuLignes: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xl, marginTop: 6 },
  apercuTexte: { color: c.text, fontSize: 16, fontWeight: '800' },
  apercuAttente: { color: c.textMuted, fontSize: 14, marginTop: 6 },
});
