// App.js - Point d'entrée (Expo Snack). Chargement -> erreur de démarrage -> écran principal.
import React from 'react';
import { View, Text, ActivityIndicator, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors, spacing } from './src/config/theme';
import { TEXTES } from './src/config/textes';
import { AppProvider, useAppli } from './src/store/AppProvider';
import EcranLivre from './src/ecrans/EcranLivre';

function Contenu() {
  const { etat } = useAppli();

  if (etat.erreurInit) {
    return (
      <View style={styles.centre}>
        <Text style={styles.icone}>⚠️</Text>
        <Text style={[styles.titre, { color: colors.depense }]}>Impossible d'ouvrir la base</Text>
        <Text style={styles.message}>{etat.erreurInit}</Text>
      </View>
    );
  }
  if (!etat.pret) {
    return (
      <View style={styles.centre}>
        <Text style={styles.icone}>📘</Text>
        <Text style={styles.titre}>{TEXTES.appNom}</Text>
        <Text style={styles.message}>{TEXTES.chargement}</Text>
        <ActivityIndicator color={colors.accent} size="large" style={{ marginTop: spacing.xl }} />
      </View>
    );
  }
  return <EcranLivre />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <AppProvider>
        <Contenu />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  centre: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  icone: { fontSize: 56, marginBottom: spacing.md },
  titre: { color: colors.text, fontSize: 26, fontWeight: '800', letterSpacing: 3 },
  message: { color: colors.textMuted, fontSize: 14, marginTop: spacing.sm, textAlign: 'center' },
});
