// EcranAccueil.js - Tableau de bord : soldes en couleurs, alertes, envoi au PC, dernières écritures.
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { radius, spacing } from '../config/theme';
import { isoVersAffichage } from '../logique/dates';
import { normaliserUrl, formaterDateSync } from '../logique/synchro';
import { useAppli } from '../store/AppProvider';
import { useStyles } from '../store/ThemeProvider';
import { Bouton, Montant } from '../composants/ui';
import CarteResume from '../composants/resume/CarteResume';
import BandeauControle from '../composants/resume/BandeauControle';

const creerStyles = (c) => StyleSheet.create({
  contenu: { padding: spacing.lg, paddingBottom: 110 },
  carte: { backgroundColor: c.surface, borderRadius: radius.xl, borderWidth: 1.5, borderColor: c.border, padding: spacing.lg, marginTop: spacing.lg },
  titreCarte: { color: c.text, fontSize: 17, fontWeight: '800' },
  texteCarte: { color: c.textMuted, fontSize: 14, lineHeight: 20, marginTop: 4 },
  etatOk: { color: c.recette, fontWeight: '700' },
  etatKo: { color: c.depense, fontWeight: '700' },
  ligneBoutons: { marginTop: spacing.md, flexDirection: 'row', gap: spacing.sm },
  enteteListe: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl, marginBottom: spacing.sm },
  titreListe: { color: c.text, fontSize: 18, fontWeight: '800' },
  lien: { color: c.accent, fontSize: 15, fontWeight: '800' },
  ligne: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1.5, borderColor: c.border, padding: spacing.md, marginBottom: spacing.sm, gap: spacing.md },
  puce: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  puceTexte: { fontSize: 15, fontWeight: '900' },
  ligneTexte: { flex: 1 },
  ligneLibelle: { color: c.text, fontSize: 15, fontWeight: '700' },
  ligneDate: { color: c.textMuted, fontSize: 13, marginTop: 1 },
  ligneMontant: { fontSize: 16, fontWeight: '900' },
  vide: { color: c.textMuted, fontSize: 14, textAlign: 'center', paddingVertical: spacing.lg },
});

export default function EcranAccueil({ calcul, onAller, onModifierReport, onModifierEcriture }) {
  const { etat, actions } = useAppli();
  const { c, styles } = useStyles(creerStyles);
  const { reglages, synchro } = etat;
  const configure = !!normaliserUrl(reglages.syncUrl);
  const derniers = calcul.lignes.slice(-5).reverse();
  const res = synchro.resultat;

  return (
    <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
      <CarteResume calcul={calcul} ouverture={etat.ouverture} mois={etat.moisCourant} chargement={etat.chargement} onModifierReport={onModifierReport} />
      <BandeauControle controle={calcul.controle} />

      <View style={styles.carte}>
        <Text style={styles.titreCarte}>☁️  Logiciel du PC</Text>
        {configure ? (
          <>
            <Text style={styles.texteCarte}>
              {synchro.enAttente > 0
                ? `${synchro.enAttente} écriture${synchro.enAttente > 1 ? 's' : ''} pas encore envoyée${synchro.enAttente > 1 ? 's' : ''}.`
                : 'Tout est envoyé au PC.'}
              {reglages.derniereSync ? `  Dernier envoi : ${formaterDateSync(reglages.derniereSync)}.` : ''}
            </Text>
            {res ? <Text style={[styles.texteCarte, res.ok ? styles.etatOk : styles.etatKo]}>{res.ok ? '✔ ' : '✖ '}{res.message}</Text> : null}
            <View style={styles.ligneBoutons}>
              <Bouton libelle="Envoyer maintenant" icone="⬆" couleur={c.ongletReglages} onPress={() => actions.synchroniser()} charge={synchro.enCours} style={{ flex: 1 }} />
            </View>
          </>
        ) : (
          <>
            <Text style={styles.texteCarte}>Envoyez vos écritures vers le logiciel de votre PC dès qu'elles sont saisies.</Text>
            <View style={styles.ligneBoutons}>
              <Bouton libelle="Configurer la connexion" variante="contour" couleur={c.ongletReglages} onPress={() => onAller('reglages')} style={{ flex: 1 }} />
            </View>
          </>
        )}
      </View>

      <View style={styles.enteteListe}>
        <Text style={styles.titreListe}>Dernières écritures</Text>
        {calcul.lignes.length > 0 ? (
          <TouchableOpacity onPress={() => onAller('ecritures')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.lien}>Tout voir ›</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {derniers.length === 0 ? <Text style={styles.vide}>Aucune écriture ce mois-ci. Touchez « Nouvelle écriture ».</Text> : derniers.map((l) => {
        const recette = l.sens === 1;
        return (
          <TouchableOpacity key={l.id} style={styles.ligne} activeOpacity={0.85} onPress={() => onModifierEcriture(l)}>
            <View style={[styles.puce, { backgroundColor: recette ? c.recetteSoft : c.depenseSoft }]}>
              <Text style={[styles.puceTexte, { color: recette ? c.recette : c.depense }]}>{recette ? '▲' : '▼'}</Text>
            </View>
            <View style={styles.ligneTexte}>
              <Text style={styles.ligneLibelle} numberOfLines={1}>{l.libelle || '(sans libellé)'}</Text>
              <Text style={styles.ligneDate}>{isoVersAffichage(l.date)}</Text>
            </View>
            <Montant valeur={l.sens * l.montant} signe couleur={recette ? c.recette : c.depense} style={styles.ligneMontant} />
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
