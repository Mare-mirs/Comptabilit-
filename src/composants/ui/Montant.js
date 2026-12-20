// Montant.js - Affiche un montant formaté (chiffres alignés), avec couleur et signe facultatifs.
import React from 'react';
import { Text } from 'react-native';
import { chiffres } from '../../config/theme';
import { DEVISE } from '../../config/constantes';
import { formaterMontant, formaterMontantSigne } from '../../logique/argent';
import { useTheme } from '../../store/ThemeProvider';

export const Montant = ({ valeur, couleur, signe, devise, style }) => {
  const { c } = useTheme();
  return (
    <Text style={[chiffres, { color: couleur || c.text }, style]}>
      {signe ? formaterMontantSigne(valeur) : formaterMontant(valeur)}{devise ? ` ${DEVISE}` : ''}
    </Text>
  );
};
