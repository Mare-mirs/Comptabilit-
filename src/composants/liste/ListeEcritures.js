// ListeEcritures.js - Liste défilante : [résumé + recherche] en tête, puis une carte par écriture.
import React, { useState } from 'react';
import { View, Text, FlatList, Alert, StyleSheet } from 'react-native';
import { colors, spacing } from '../../config/theme';
import { ModalConfirmation, ModalEnLettres } from '../ui';
import BarreRecherche from './BarreRecherche';
import CarteEcriture from './CarteEcriture';

export default function ListeEcritures({
  lignes, nombreTotal, entete, recherche, onRecherche, onModifier, onSupprimer,
}) {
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
    <View>
      {entete}
      <BarreRecherche valeur={recherche} onChangeText={onRecherche} />
      {recherche.trim() ? <Text style={styles.resultats}>{lignes.length} résultat{lignes.length > 1 ? 's' : ''} sur {nombreTotal} · les soldes affichés restent ceux du mois entier</Text> : null}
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
            <Text style={styles.videTexte}>{nombreTotal === 0 ? 'Aucune écriture ce mois-ci' : 'Aucun résultat pour cette recherche'}</Text>
            {nombreTotal === 0 ? <Text style={styles.videAide}>Touchez « Nouvelle écriture » pour commencer.</Text> : null}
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

const styles = StyleSheet.create({
  flex: { flex: 1 },
  contenu: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  resultats: { color: colors.textFaint, fontSize: 12, marginBottom: spacing.sm },
  vide: { alignItems: 'center', paddingVertical: spacing.xxl },
  videIcone: { fontSize: 32, marginBottom: spacing.sm },
  videTexte: { color: colors.textMuted, fontSize: 15, fontWeight: '600' },
  videAide: { color: colors.textFaint, fontSize: 13, marginTop: 4 },
});
