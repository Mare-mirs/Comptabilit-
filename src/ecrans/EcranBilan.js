// EcranBilan.js - Bilan du mois (report + recettes - dépenses = solde final) et exports PDF / Word / CSV.
// Les fichiers sont fabriqués par logique/exportHtml.js et logique/exportCsv.js.
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../config/theme';
import { MOIS } from '../config/textes';
import { useAppli } from '../store/AppProvider';
import { genererHtml } from '../logique/exportHtml';
import { genererCsv } from '../logique/exportCsv';
import { nomFichier } from '../logique/exportCommun';
import { nombreEnLettres } from '../logique/nombreEnLettres';
import { decrireControle } from '../logique/calculs';
import { exporterPdf, exporterWord, exporterCsv } from '../services/fichiers';
import { FeuilleModale, Montant } from '../composants/ui';

// Les formats proposés : pour en ajouter un, ajouter une ligne ici.
const FORMATS = [
  { id: 'pdf', icone: '📑', titre: 'PDF', description: 'Document prêt à imprimer ou à envoyer', couleur: colors.depense },
  { id: 'word', icone: '📄', titre: 'Word', description: 'Fichier .doc modifiable', couleur: colors.banque },
  { id: 'csv', icone: '📊', titre: 'Excel / CSV', description: 'Tableur : montants calculables', couleur: colors.recette },
];

const Ligne = ({ libelle, valeurs, fort }) => (
  <View style={[styles.ligne, fort && styles.ligneForte]}>
    <Text style={[styles.cellLibelle, fort && styles.fort]}>{libelle}</Text>
    {valeurs.map((v, i) => (
      <View key={i} style={styles.cellValeur}>
        <Montant valeur={v} couleur={v < 0 ? colors.depense : colors.text} style={[styles.valeur, fort && styles.fort]} />
      </View>
    ))}
  </View>
);

export default function EcranBilan({ visible, onClose, calcul }) {
  const { etat } = useAppli();
  const annee = etat.anneeCourante;
  const mois = etat.moisCourant;
  const [enCours, setEnCours] = useState(null);
  const { ouverture, cloture, entrees, sorties } = calcul;
  const alertes = decrireControle(calcul.controle);

  const lancer = async (format) => {
    setEnCours(format);
    try {
      const parametres = { calcul, annee, mois };
      if (format === 'pdf') await exporterPdf(genererHtml({ ...parametres, format: 'pdf' }), nomFichier(annee, mois, 'pdf'));
      else if (format === 'word') await exporterWord(genererHtml({ ...parametres, format: 'word' }), nomFichier(annee, mois, 'doc'));
      else await exporterCsv(genererCsv(parametres), nomFichier(annee, mois, 'csv'));
    } catch (e) {
      Alert.alert('Export impossible', e.message);
    } finally {
      setEnCours(null);
    }
  };

  return (
    <FeuilleModale visible={visible} titre={`Bilan de ${MOIS[mois - 1].toLowerCase()} ${annee}`} onClose={onClose}>
      <View style={styles.tableau}>
        <View style={styles.ligne}>
          <Text style={styles.cellLibelle} />
          {['Caisse', 'Banque', 'Total'].map((t) => <Text key={t} style={[styles.cellValeur, styles.entete]}>{t}</Text>)}
        </View>
        <Ligne libelle="Report" valeurs={[ouverture.caisse, ouverture.banque, ouverture.total]} />
        <Ligne libelle="+ Recettes" valeurs={[entrees.caisse, entrees.banque, entrees.total]} />
        <Ligne libelle="− Dépenses" valeurs={[sorties.caisse, sorties.banque, sorties.total]} />
        <Ligne libelle="= Solde final" valeurs={[cloture.caisse, cloture.banque, cloture.total]} fort />
      </View>

      <View style={styles.arrete}>
        <Text style={styles.arreteTitre}>ARRÊTÉ À LA SOMME DE</Text>
        <Text style={styles.arreteTexte}>{nombreEnLettres(cloture.total)}</Text>
      </View>

      <Text style={[styles.controle, !calcul.controle.ok && { color: colors.alerte }]}>
        {calcul.controle.ok
          ? '✔ Contrôle d\'équilibre réussi : report + recettes − dépenses = solde final.'
          : `⚠ ${alertes.map((a) => a.texte).join(' ') || 'Écart détecté.'}`}
      </Text>

      <Text style={styles.sectionTitre}>EXPORTER</Text>
      {FORMATS.map((f) => (
        <TouchableOpacity key={f.id} style={[styles.format, { borderColor: f.couleur + '66' }]} onPress={() => lancer(f.id)} disabled={enCours !== null} activeOpacity={0.8} accessibilityRole="button" accessibilityLabel={`Exporter en ${f.titre}`}>
          <Text style={styles.formatIcone}>{f.icone}</Text>
          <View style={styles.formatInfo}>
            <Text style={[styles.formatTitre, { color: f.couleur }]}>{f.titre}</Text>
            <Text style={styles.formatDescription}>{f.description}</Text>
          </View>
          {enCours === f.id ? <ActivityIndicator color={f.couleur} /> : <Text style={[styles.formatFleche, { color: f.couleur }]}>›</Text>}
        </TouchableOpacity>
      ))}
    </FeuilleModale>
  );
}

const styles = StyleSheet.create({
  tableau: { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  ligne: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  ligneForte: { backgroundColor: colors.accentSoft, borderBottomWidth: 0 },
  cellLibelle: { flex: 1.3, color: colors.textMuted, fontSize: 13 },
  cellValeur: { flex: 1, alignItems: 'flex-end' },
  entete: { color: colors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 0.5, textAlign: 'right' },
  valeur: { fontSize: 13, fontWeight: '600' },
  fort: { color: colors.text, fontWeight: '800' },
  arrete: { marginTop: spacing.md, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  arreteTitre: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  arreteTexte: { color: colors.text, fontSize: 15, lineHeight: 22, marginTop: 4, fontStyle: 'italic' },
  controle: { color: colors.recette, fontSize: 12, lineHeight: 17, marginTop: spacing.md },
  sectionTitre: { color: colors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginTop: spacing.xl, marginBottom: spacing.sm },
  format: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceAlt, borderRadius: radius.md, borderWidth: 1, padding: spacing.md, marginBottom: spacing.sm },
  formatIcone: { fontSize: 24, marginRight: spacing.md },
  formatInfo: { flex: 1 },
  formatTitre: { fontSize: 16, fontWeight: '800' },
  formatDescription: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  formatFleche: { fontSize: 26, fontWeight: '700' },
});
