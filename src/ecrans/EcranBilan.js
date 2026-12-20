// EcranBilan.js - Bilan du mois (report + recettes - dépenses = solde final) et exports PDF / Word / CSV.
// Les fichiers sont fabriqués par logique/exportHtml.js et logique/exportCsv.js.
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { radius, spacing } from '../config/theme';
import { MOIS } from '../config/textes';
import { useAppli } from '../store/AppProvider';
import { genererHtml } from '../logique/exportHtml';
import { genererCsv } from '../logique/exportCsv';
import { nomFichier } from '../logique/exportCommun';
import { nombreEnLettres } from '../logique/nombreEnLettres';
import { decrireControle } from '../logique/calculs';
import { exporterPdf, exporterWord, exporterCsv } from '../services/fichiers';
import { useStyles } from '../store/ThemeProvider';
import { Montant } from '../composants/ui';

// Les formats proposés : pour en ajouter un, ajouter une ligne ici.
const formats = (c) => [
  { id: 'pdf', icone: '📑', titre: 'PDF', description: 'Document prêt à imprimer ou à envoyer', couleur: c.fondDepense },
  { id: 'word', icone: '📄', titre: 'Word', description: 'Fichier .doc modifiable', couleur: c.fondBanque },
  { id: 'csv', icone: '📊', titre: 'Excel / CSV', description: 'Tableur : montants calculables', couleur: c.fondRecette },
];

const Ligne = ({ libelle, valeurs, fort, styles, c }) => (
  <View style={[styles.ligne, fort && styles.ligneForte]}>
    <Text style={[styles.cellLibelle, fort && styles.fort]}>{libelle}</Text>
    {valeurs.map((v, i) => (
      <View key={i} style={styles.cellValeur}>
        <Montant valeur={v} couleur={v < 0 ? c.depense : c.text} style={[styles.valeur, fort && styles.fort]} />
      </View>
    ))}
  </View>
);

export default function EcranBilan({ calcul }) {
  const { etat } = useAppli();
  const { c, styles } = useStyles(creerStyles);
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
    <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
      <Text style={styles.titre}>Bilan de {MOIS[mois - 1].toLowerCase()} {annee}</Text>

      <View style={styles.tableau}>
        <View style={[styles.ligne, { backgroundColor: c.accentFond }]}>
          <Text style={styles.cellLibelle} />
          {['Caisse', 'Banque', 'Total'].map((t) => <Text key={t} style={[styles.cellValeur, styles.entete]}>{t}</Text>)}
        </View>
        <Ligne styles={styles} c={c} libelle="Report" valeurs={[ouverture.caisse, ouverture.banque, ouverture.total]} />
        <Ligne styles={styles} c={c} libelle="+ Recettes" valeurs={[entrees.caisse, entrees.banque, entrees.total]} />
        <Ligne styles={styles} c={c} libelle="− Dépenses" valeurs={[sorties.caisse, sorties.banque, sorties.total]} />
        <Ligne styles={styles} c={c} libelle="= Solde final" valeurs={[cloture.caisse, cloture.banque, cloture.total]} fort />
      </View>

      <View style={styles.arrete}>
        <Text style={styles.arreteTitre}>Arrêté à la somme de</Text>
        <Text style={styles.arreteTexte}>{nombreEnLettres(cloture.total)}</Text>
      </View>

      <Text style={[styles.controle, !calcul.controle.ok && { color: c.alerte }]}>
        {calcul.controle.ok
          ? "✔ Contrôle d'équilibre réussi : report + recettes − dépenses = solde final."
          : `⚠ ${alertes.map((a) => a.texte).join(' ') || 'Écart détecté.'}`}
      </Text>

      <Text style={styles.sectionTitre}>Exporter ce bilan</Text>
      {formats(c).map((f) => (
        <TouchableOpacity key={f.id} style={[styles.format, { borderColor: f.couleur }]} onPress={() => lancer(f.id)} disabled={enCours !== null} activeOpacity={0.8} accessibilityRole="button" accessibilityLabel={`Exporter en ${f.titre}`}>
          <View style={[styles.formatIcone, { backgroundColor: f.couleur }]}><Text style={styles.formatEmoji}>{f.icone}</Text></View>
          <View style={styles.formatInfo}>
            <Text style={styles.formatTitre}>{f.titre}</Text>
            <Text style={styles.formatDescription}>{f.description}</Text>
          </View>
          {enCours === f.id ? <ActivityIndicator color={f.couleur} /> : <Text style={[styles.formatFleche, { color: f.couleur }]}>›</Text>}
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const creerStyles = (c) => StyleSheet.create({
  contenu: { padding: spacing.lg, paddingBottom: spacing.xxl },
  titre: { color: c.text, fontSize: 22, fontWeight: '900', marginBottom: spacing.md },
  tableau: { backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1.5, borderColor: c.border, overflow: 'hidden' },
  ligne: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: spacing.md, borderBottomWidth: 1, borderBottomColor: c.border },
  ligneForte: { backgroundColor: c.accentSoft, borderBottomWidth: 0 },
  cellLibelle: { flex: 1.3, color: c.textMuted, fontSize: 14, fontWeight: '600' },
  cellValeur: { flex: 1, alignItems: 'flex-end' },
  entete: { color: '#ffffff', fontSize: 13, fontWeight: '800', textAlign: 'right' },
  valeur: { fontSize: 14, fontWeight: '700' },
  fort: { color: c.text, fontWeight: '900' },
  arrete: { marginTop: spacing.md, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.surface },
  arreteTitre: { color: c.textMuted, fontSize: 13, fontWeight: '700' },
  arreteTexte: { color: c.text, fontSize: 16, lineHeight: 23, marginTop: 4, fontStyle: 'italic' },
  controle: { color: c.recette, fontSize: 13, lineHeight: 19, marginTop: spacing.md, fontWeight: '600' },
  sectionTitre: { color: c.text, fontSize: 18, fontWeight: '800', marginTop: spacing.xl, marginBottom: spacing.sm },
  format: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 2, padding: spacing.md, marginBottom: spacing.sm },
  formatIcone: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  formatEmoji: { fontSize: 22 },
  formatInfo: { flex: 1 },
  formatTitre: { color: c.text, fontSize: 17, fontWeight: '800' },
  formatDescription: { color: c.textMuted, fontSize: 13, marginTop: 2 },
  formatFleche: { fontSize: 30, fontWeight: '700' },
});
