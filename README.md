# 📘 COMPTA — Livre de caisse et banque (Expo SDK 51)

## La logique de calcul (une seule vérité)

- Deux comptes : **Caisse** et **Banque**, chacun avec son solde initial (le *report*).
- Chaque écriture porte deux mouvements signés (caisse, banque) dont la somme vaut **+montant** (recette) ou **−montant** (dépense). Le formulaire garantit cette règle : on ne peut plus enregistrer une ventilation fausse.
- Solde d'un compte = solde initial + ses mouvements. Solde total = caisse + banque = report + recettes − dépenses.
- **Report mensuel** = solde de *clôture* du mois précédent, recalculé à partir des écritures réelles. Il n'est jamais figé : corriger une vieille écriture met à jour tous les mois suivants.
- Le report peut être saisi à la main (premier mois, recalage sur relevé) : pastille « Saisi » ; sinon « Auto ».
- Tous les calculs se font en **centimes entiers** : aucune erreur d'arrondi.
- La recherche ne filtre que l'affichage : les soldes restent ceux du mois entier.
- Contrôles automatiques : écriture incohérente, caisse négative, équilibre report + recettes − dépenses = solde final.

## Où modifier quoi ?

| Je veux changer…                         | Fichier                                   |
|------------------------------------------|-------------------------------------------|
| couleurs, espacements                    | `src/config/theme.js`                     |
| devise, bornes, types                    | `src/config/constantes.js`                |
| mois, messages d'erreur                  | `src/config/textes.js`                    |
| soldes, totaux, contrôles                | `src/logique/calculs.js`                  |
| règle du report mensuel                  | `src/logique/report.js`                   |
| répartition caisse / banque              | `src/logique/ventilation.js`              |
| règles de saisie                         | `src/logique/validation.js`               |
| montants (centimes, formats)             | `src/logique/argent.js`                   |
| montant en lettres                       | `src/logique/nombreEnLettres.js`          |
| document PDF / Word                      | `src/logique/exportHtml.js`               |
| fichier CSV                              | `src/logique/exportCsv.js`                |
| SQL                                      | `src/donnees/baseDeDonnees.js`            |
| formats d'export proposés                | `src/ecrans/EcranBilan.js`                |
| onglets, bouton ＋                        | `src/ecrans/Coquille.js`                  |
| réglages, connexion au PC (écran)        | `src/ecrans/EcranReglages.js`             |
| règles d'envoi au PC                     | `src/logique/synchro.js`                  |

## Structure

```
App.js
src/config/      theme, constantes, textes
src/logique/     règles métier pures (testées) : argent, dates, calculs, report, ventilation,
                 validation, recherche, nombreEnLettres, exportHtml, exportCsv, exportCommun
src/donnees/     baseDeDonnees (SQLite), ouvertures (report)
src/services/    fichiers (PDF / Word / CSV + partage natif)
src/store/       etat, AppProvider (données + réglages + envoi), ThemeProvider (clair/sombre)
src/ecrans/      Coquille (onglets), EcranAccueil, EcranLivre, EcranBilan, EcranReglages
src/composants/  ui, entete, resume, liste, formulaires
tests/           53 tests de la logique
serveur-pc/      récepteur Node.js pour le PC + description du format d'envoi
```

## Tests

`node --test` (Node 22 ou plus) lance les tests de `tests/` : montants, dates, nombres en lettres,
calculs (dont 2 000 tirages aléatoires), report mensuel, ventilation, validation, recherche.

## Exports

PDF (A4 paysage), Word (.doc) et CSV (Excel) sont de **vrais fichiers**, ouverts via le partage du téléphone.
À tester dans Expo Go sur un téléphone (le partage de fichiers n'existe pas dans l'aperçu web de Snack).

## Apparence et réglages
- 4 écrans (barre du bas) : **Accueil** (tableau de bord en couleurs), **Écritures** (recherche + filtre recettes/dépenses), **Bilan** (tableau + exports), **Réglages**.
- Mode **Automatique** (suit le téléphone), **Clair** ou **Sombre**, et 5 couleurs principales au choix. Tout est enregistré sur le téléphone.
- Les couleurs sont dans `src/config/theme.js`. Un composant écrit ses styles avec `useStyles(creerStyles)` (jamais de couleur « en dur »).

## Connexion au logiciel du PC
L'application envoie les écritures **nouvelles, modifiées ou supprimées** vers une adresse web (HTTP/HTTPS), en JSON.
- Réglages > « Connexion au logiciel du PC » : adresse (ex. `http://192.168.1.20:8080`), clé d'accès facultative, envoi automatique après chaque saisie, boutons Tester / Envoyer.
- Hors connexion, tout reste sur le téléphone : les écritures partent au prochain envoi réussi.
- Un renvoi ne crée jamais de doublon : chaque écriture a un identifiant unique (`uid`).
- `serveur-pc/recepteur.js` est un récepteur prêt à l'emploi (Node.js, aucune installation) : il range tout dans `ecritures.json` et `ecritures.csv` (Excel). Pour brancher votre propre logiciel : `serveur-pc/PROTOCOLE.md`.
- Règles d'envoi (pures, testées) : `src/logique/synchro.js` ; réseau : `src/services/synchro.js`.

## Fabriquer l'APK Android
Automatique : chaque modification poussée sur la branche `main` de GitHub lance la construction (`.github/workflows/main.yml`).
L'APK se télécharge dans l'onglet « Releases » du dépôt. Le projet autorise le HTTP simple (`expo-build-properties`) pour joindre un PC du réseau local.
