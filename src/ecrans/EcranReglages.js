// EcranReglages.js - Apparence (clair / sombre / automatique, couleur) et connexion au logiciel du PC.
import React, { useState } from 'react';
import { View, Text, ScrollView, Switch, TouchableOpacity, StyleSheet } from 'react-native';
import { radius, spacing } from '../config/theme';
import { ACCENTS } from '../config/theme';
import { normaliserUrl, formaterDateSync } from '../logique/synchro';
import { useAppli } from '../store/AppProvider';
import { useStyles } from '../store/ThemeProvider';
import { Bouton, ChampTexte, ModalConfirmation, Segment } from '../composants/ui';

const creerStyles = (c) => StyleSheet.create({
  contenu: { padding: spacing.lg, paddingBottom: spacing.xxl },
  carte: { backgroundColor: c.surface, borderRadius: radius.xl, borderWidth: 1.5, borderColor: c.border, padding: spacing.lg, marginBottom: spacing.lg },
  titre: { color: c.text, fontSize: 18, fontWeight: '800', marginBottom: 2 },
  aide: { color: c.textMuted, fontSize: 14, lineHeight: 20, marginBottom: spacing.md },
  sousTitre: { color: c.text, fontSize: 14, fontWeight: '700', marginBottom: 8 },
  couleurs: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xs },
  pastille: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 3 },
  pastilleCoche: { color: '#ffffff', fontSize: 20, fontWeight: '900' },
  interrupteur: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  interrupteurTexte: { flex: 1 },
  interrupteurTitre: { color: c.text, fontSize: 15, fontWeight: '700' },
  interrupteurAide: { color: c.textMuted, fontSize: 13, marginTop: 2 },
  boutons: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  message: { fontSize: 14, fontWeight: '700', lineHeight: 20, marginTop: spacing.xs, marginBottom: spacing.sm },
  statut: { color: c.textMuted, fontSize: 13, marginTop: spacing.sm },
});

export default function EcranReglages() {
  const { etat, actions } = useAppli();
  const { c, styles } = useStyles(creerStyles);
  const r = etat.reglages;
  const [url, setUrl] = useState(r.syncUrl);
  const [token, setToken] = useState(r.syncToken);
  const [auto, setAuto] = useState(r.syncAuto);
  const [erreurUrl, setErreurUrl] = useState(null);
  const [retour, setRetour] = useState(null); // { ok, message } : test, enregistrement
  const [testEnCours, setTestEnCours] = useState(false);
  const [confirmerRenvoi, setConfirmerRenvoi] = useState(false);

  const enregistrer = async () => {
    if (url.trim() && !normaliserUrl(url)) { setErreurUrl('Adresse invalide. Exemple : http://192.168.1.20:8080'); return false; }
    setErreurUrl(null);
    await actions.definirReglages({ syncUrl: url.trim(), syncToken: token.trim(), syncAuto: auto && !!url.trim() });
    return true;
  };

  const surEnregistrer = async () => {
    if (await enregistrer()) setRetour({ ok: true, message: 'Réglages enregistrés.' });
  };

  const surTester = async () => {
    setTestEnCours(true); setRetour(null);
    setRetour(await actions.tester({ url, token }));
    setTestEnCours(false);
  };

  const surEnvoyer = async () => {
    if (!(await enregistrer())) return;
    if (!url.trim()) { setRetour({ ok: false, message: "Saisissez d'abord l'adresse du PC." }); return; }
    setRetour(null);
    const res = await actions.synchroniser();
    setRetour(res);
  };

  const res = etat.synchro.resultat;

  return (
    <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={styles.carte}>
        <Text style={styles.titre}>🎨  Apparence</Text>
        <Text style={styles.aide}>Choisissez le mode d'affichage et la couleur principale de l'application.</Text>
        <Segment
          libelle="Mode"
          valeur={r.mode}
          onChange={(mode) => actions.definirReglages({ mode })}
          options={[
            { valeur: 'systeme', libelle: '📱 Auto' },
            { valeur: 'clair', libelle: '☀️ Clair', couleur: '#d97706' },
            { valeur: 'sombre', libelle: '🌙 Sombre', couleur: '#4f46e5' },
          ]}
        />
        <Text style={styles.sousTitre}>Couleur principale</Text>
        <View style={styles.couleurs}>
          {ACCENTS.map((a) => {
            const actif = a.id === r.accent;
            return (
              <TouchableOpacity
                key={a.id}
                onPress={() => actions.definirReglages({ accent: a.id })}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={a.nom}
                accessibilityState={{ selected: actif }}
                style={[styles.pastille, { backgroundColor: a.clair, borderColor: actif ? c.text : 'transparent' }]}
              >
                {actif ? <Text style={styles.pastilleCoche}>✓</Text> : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.carte}>
        <Text style={styles.titre}>☁️  Connexion au logiciel du PC</Text>
        <Text style={styles.aide}>
          Envoie vos écritures par Wi-Fi (ou par Internet) vers le logiciel installé sur votre PC. Le téléphone et le PC doivent être sur le même réseau, sauf si le logiciel est accessible depuis Internet.
        </Text>

        <ChampTexte
          libelle="Adresse du PC"
          value={url}
          onChangeText={(v) => { setUrl(v); setErreurUrl(null); }}
          placeholder="http://192.168.1.20:8080"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          erreur={erreurUrl}
          aide="Sur le PC : ouvrez l'invite de commandes, tapez ipconfig et repérez « Adresse IPv4 »."
        />
        <ChampTexte
          libelle="Clé d'accès (facultatif)"
          value={token}
          onChangeText={setToken}
          placeholder="Mot de passe partagé avec le PC"
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
        />

        <View style={styles.interrupteur}>
          <View style={styles.interrupteurTexte}>
            <Text style={styles.interrupteurTitre}>Envoi automatique</Text>
            <Text style={styles.interrupteurAide}>Envoyer chaque écriture au PC dès qu'elle est enregistrée.</Text>
          </View>
          <Switch value={auto} onValueChange={setAuto} trackColor={{ false: c.borderLight, true: c.accentFond }} thumbColor="#ffffff" />
        </View>

        {retour ? <Text style={[styles.message, { color: retour.ok ? c.recette : c.depense }]}>{retour.ok ? '✔ ' : '✖ '}{retour.message}</Text> : null}

        <View style={styles.boutons}>
          <Bouton libelle="Tester" variante="contour" onPress={surTester} charge={testEnCours} style={{ flex: 1 }} />
          <Bouton libelle="Enregistrer" onPress={surEnregistrer} style={{ flex: 1 }} />
        </View>
        <Bouton libelle="Enregistrer et envoyer maintenant" icone="⬆" couleur={c.ongletReglages} onPress={surEnvoyer} charge={etat.synchro.enCours} />

        <Text style={styles.statut}>
          {etat.synchro.enAttente > 0 ? `${etat.synchro.enAttente} écriture${etat.synchro.enAttente > 1 ? 's' : ''} en attente d'envoi.` : 'Aucune écriture en attente.'}
          {r.derniereSync ? ` Dernier envoi réussi : ${formaterDateSync(r.derniereSync)}.` : ''}
          {res && !res.ok ? ` Dernier essai : ${res.message}` : ''}
        </Text>
        <Bouton libelle="Tout renvoyer au PC" variante="discret" petit onPress={() => setConfirmerRenvoi(true)} style={{ marginTop: spacing.sm, alignSelf: 'flex-start' }} />
      </View>

      <View style={styles.carte}>
        <Text style={styles.titre}>ℹ️  À propos</Text>
        <Text style={styles.aide}>Compta · version 3.0. Vos écritures restent enregistrées sur ce téléphone, même sans connexion.</Text>
      </View>

      <ModalConfirmation
        visible={confirmerRenvoi}
        titre="Tout renvoyer au PC ?"
        message="Toutes les écritures seront envoyées de nouveau, comme si c'était la première fois. Utile si le PC a perdu ses données. Le logiciel du PC doit ignorer les doublons (il les reconnaît à leur identifiant)."
        libelleConfirmer="Renvoyer"
        onConfirmer={async () => { setConfirmerRenvoi(false); await actions.toutRenvoyer(); setRetour({ ok: true, message: 'Tout sera renvoyé au prochain envoi.' }); }}
        onAnnuler={() => setConfirmerRenvoi(false)}
      />
    </ScrollView>
  );
}
