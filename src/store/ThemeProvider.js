// ThemeProvider.js - Fournit les couleurs (clair / sombre / automatique + couleur principale) à toute l'app.
// Usage dans un composant :
//   const creerStyles = (c) => StyleSheet.create({ boite: { backgroundColor: c.surface } });
//   const { c, styles } = useStyles(creerStyles);
import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { creerCouleurs } from '../config/theme';
import { useAppli } from './AppProvider';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const { etat } = useAppli();
  const systeme = useColorScheme();
  const { mode, accent } = etat.reglages;
  const sombre = mode === 'sombre' || (mode === 'systeme' && systeme === 'dark');
  const valeur = useMemo(() => ({ c: creerCouleurs(sombre, accent), sombre }), [sombre, accent]);
  return <ThemeContext.Provider value={valeur}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);

export const useStyles = (fabrique) => {
  const { c } = useTheme();
  const styles = useMemo(() => fabrique(c), [fabrique, c]);
  return { c, styles };
};
