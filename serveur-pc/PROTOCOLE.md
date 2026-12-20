# Ce que l'application envoie au PC

Pour brancher **votre propre logiciel** à la place de `recepteur.js`, il suffit d'accepter ces requêtes.

- Méthode : `POST` sur l'adresse saisie dans l'application (n'importe quel chemin).
- En-têtes : `Content-Type: application/json`, et `Authorization: Bearer <clé>` si une clé est saisie.
- Réponse attendue : un code **200 à 299** (le corps est ignoré). Tout autre code est affiché comme une erreur.

## Test de connexion (bouton « Tester »)
```json
{ "version": 1, "action": "test", "appareil": "tel-ab12cd", "envoye_le": "2026-12-20T10:00:00.000Z" }
```

## Envoi des écritures
```json
{
  "version": 1,
  "action": "sync",
  "appareil": "tel-ab12cd",
  "envoye_le": "2026-12-20T10:00:00.000Z",
  "devise": "FCFA",
  "ecritures": [
    {
      "uid": "tel-ab12cd-12",
      "id": 12,
      "date": "2026-12-18",
      "numero": "007",
      "libelle": "Vente de marchandises",
      "reference": "FAC-2026-014",
      "type": "recette",
      "montant": 15000,
      "caisse": 10000,
      "banque": 5000
    }
  ],
  "supprimees": [ { "uid": "tel-ab12cd-9", "id": 9 } ]
}
```

- `uid` identifie l'écriture de façon unique : **si vous recevez deux fois le même `uid`, mettez à jour la ligne** (pas de doublon). C'est ce qui rend les renvois sans danger.
- `type` vaut `recette` ou `depense`. `montant` est toujours positif.
- `caisse` et `banque` sont des mouvements **signés** (négatifs pour une dépense) : `caisse + banque = +montant` (recette) ou `-montant` (dépense).
- `supprimees` : écritures déjà envoyées puis supprimées sur le téléphone, à retirer chez vous.
- Un envoi contient au plus 200 écritures ; s'il y en a plus, l'application envoie plusieurs requêtes.
- Sont envoyées uniquement les écritures **nouvelles, modifiées ou supprimées** depuis le dernier envoi réussi.
