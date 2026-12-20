// ListeEcritures.js - Liste défilante : [recherche + filtres] en tête, puis une carte par écriture.
import React, { useState } from 'react';
import { View, Text, FlatList, Alert, StyleSheet } from 'react-native';
import { spacing } from '../../config/theme';
import { useStyles } from '../../store/ThemeProvider';
import { ModalConfirmation, ModalEnLettres, Segment } from '../ui';
import BarreRecherche from './BarreRecherche';
import CarteEcriture from './CarteEcriture';

const creerStyles = (c) => StyleSheet.create({
  flex: { flex: 1 },
  contenu: { paddingHorizontal: spacing.lg, paddingBottom: 110 },
  tete: { paddingTop: spacing.lg, gap: spacing.md, marginBottom: spacing.sm },
  resultats: { color: c.textMuted, fontSize: 13, marginBottom: spacing.sm },
  vide: { alignItems: 'center', paddingVertical: spacing.xxl },
  videIcone: { fontSize: 40, marginBottom: spacing.sm },
  videTexte: { color: c.text, fontSize: 17, fontWeight: '700' },
  videAide: { color: c.textMuted, fontSize: 14, marginTop: 4 },
});

export default function ListeEcritures({
  lignes, nombreTotal, recherche, onRecherche, filtre, onFiltre, onModifier, onSupprimer,
}) {
  const { c, styles } = useStyles(creerStyles);
  const [idSelectionne, setIdSelectionne] = useState(null);
  const [idASupprimer, setIdASupprimer] = useState(null);
  const [enLettres, setEnLettres] = useState(null);

  const confirmerSuppression = async () => {
    const id = idASupprimer;
    setIdASupprimer(null);
    try { await onSupprimer(id); setIdSelectionne(null); }
    catch (e) { Alert.alert('Suppression impossible', e.message); }
  };

  const enTete = (
    <View style={styles.tete}>
      <BarreRecherche valeur={recherche} onChangeText={onRecherche} />
      <Segment
        style={{ marginBottom: 0 }}
        valeur={filtre}
        onChange={onFiltre}
        options={[
          { valeur: 'tous', libelle: 'Toutes', couleur: c.accentFond },
          { valeur: 'recette', libelle: '▲ Recettes', couleur: c.fondRecette },
          { valeur: 'depense', libelle: '▼ Dépenses', couleur: c.fondDepense },
        ]}
      />
      {recherche.trim() || filtre !== 'tous'
        ? <Text style={styles.resultats}>{lignes.length} écriture{lignes.length > 1 ? 's' : ''} sur {nombreTotal} · les soldes restent ceux du mois entier</Text>
        : null}
    </View>
  );

  return (
    <View style={styles.flex}>
      <FlatList
        data={lignes}
        keyExtractor={(l) => String(l.id)}
        extraData={idSelectionne}
        ListHeaderComponent={enTete}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.contenu}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.vide}>
            <Text style={styles.videIcone}>🗒️</Text>
            <Text style={styles.videTexte}>{nombreTotal === 0 ? 'Aucune écriture ce mois-ci' : 'Aucun résultat'}</Text>
            {nombreTotal === 0 ? <Text style={styles.videAide}>Touchez le bouton ＋ pour commencer.</Text> : null}
          </View>
        }
        renderItem={({ item }) => (
          <CarteEcriture
            ligne={item}
            selectionnee={item.id === idSelectionne}
            onPress={() => setIdSelectionne(item.id === idSelectionne ? null : item.id)}
            onModifier={() => onModifier(item)}
            onSupprimer={() => setIdASupprimer(item.id)}
            onEnLettres={() => setEnLettres(item)}
          />
        )}
      />

      <ModalConfirmation
        visible={idASupprimer !== null}
        titre="Supprimer l'écriture ?"
        message="Cette action est irréversible. Les soldes du mois et des mois suivants seront recalculés."
        libelleConfirmer="Supprimer"
        onConfirmer={confirmerSuppression}
        onAnnuler={() => setIdASupprimer(null)}
      />
      {enLettres ? (
        <ModalEnLettres visible montant={enLettres.montant} titre={enLettres.libelle || 'Montant'} onFermer={() => setEnLettres(null)} />
      ) : null}
    </View>
  );
}
