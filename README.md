# 📘 COMPTA — Livre de caisse et banque (Expo Snack, SDK 51)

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

## Structure

```
App.js
src/config/      theme, constantes, textes
src/logique/     règles métier pures (testées) : argent, dates, calculs, report, ventilation,
                 validation, recherche, nombreEnLettres, exportHtml, exportCsv, exportCommun
src/donnees/     baseDeDonnees (SQLite), ouvertures (report)
src/services/    fichiers (PDF / Word / CSV + partage natif)
src/store/       etat, AppProvider
src/ecrans/      EcranLivre, EcranBilan
src/composants/  ui, entete, resume, liste, formulaires
tests/           45 tests de la logique
```

## Tests

`node --test` (Node 22 ou plus) lance les tests de `tests/` : montants, dates, nombres en lettres,
calculs (dont 2 000 tirages aléatoires), report mensuel, ventilation, validation, recherche.

## Exports

PDF (A4 paysage), Word (.doc) et CSV (Excel) sont de **vrais fichiers**, ouverts via le partage du téléphone.
À tester dans Expo Go sur un téléphone (le partage de fichiers n'existe pas dans l'aperçu web de Snack).

## Fabriquer l'APK Android

Sur un ordinateur, dans le dossier du projet (compte gratuit sur expo.dev requis) :

```
npm install
npx eas-cli login
npx eas-cli build -p android --profile preview
```

Le lien de téléchargement de l'APK s'affiche à la fin. Les fichiers `app.json`, `eas.json` et `babel.config.js` sont déjà prêts.
L'identifiant Android est `com.mareMirs.comptaapp` : changez-le dans `app.json` avant la première construction si besoin.
