// Montant.js - Affiche un montant formaté (chiffres alignés), avec couleur et signe facultatifs.
import React from 'react';
import { Text } from 'react-native';
import { colors, chiffres } from '../../config/theme';
import { DEVISE } from '../../config/constantes';
import { formaterMontant, formaterMontantSigne } from '../../logique/argent';

export const Montant = ({ valeur, couleur = colors.text, signe, devise, style }) => (
  <Text style={[chiffres, { color: couleur }, style]}>
    {signe ? formaterMontantSigne(valeur) : formaterMontant(valeur)}{devise ? ` ${DEVISE}` : ''}
  </Text>
);
