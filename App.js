// App.js - Point d'entrée. Chargement -> erreur de démarrage -> application (4 écrans).
import React from 'react';
import { View, Text, ActivityIndicator, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { spacing } from './src/config/theme';
import { TEXTES } from './src/config/textes';
import { AppProvider, useAppli } from './src/store/AppProvider';
import { ThemeProvider, useStyles } from './src/store/ThemeProvider';
import Coquille from './src/ecrans/Coquille';

const creerStyles = (c) => StyleSheet.create({
  centre: { flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  icone: { fontSize: 56, marginBottom: spacing.md },
  titre: { color: c.accent, fontSize: 28, fontWeight: '900', letterSpacing: 3 },
  message: { color: c.textMuted, fontSize: 15, marginTop: spacing.sm, textAlign: 'center' },
});

function Contenu() {
  const { etat } = useAppli();
  const { c, styles } = useStyles(creerStyles);

  if (etat.erreurInit) {
    return (
      <View style={styles.centre}>
        <Text style={styles.icone}>⚠️</Text>
        <Text style={[styles.titre, { color: c.depense }]}>Impossible d'ouvrir la base</Text>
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
        <ActivityIndicator color={c.accent} size="large" style={{ marginTop: spacing.xl }} />
      </View>
    );
  }
  return <Coquille />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <ThemeProvider>
          <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
          <Contenu />
        </ThemeProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
