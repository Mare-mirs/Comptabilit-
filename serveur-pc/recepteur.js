// recepteur.js - Petit serveur à lancer sur le PC pour recevoir les écritures envoyées par l'application Compta.
// Aucune installation : il suffit de Node.js (https://nodejs.org). Lancement : « node recepteur.js » (ou lancer.bat).
//
// Il enregistre tout dans le dossier « donnees » :
//   ecritures.json : les écritures (une par identifiant « uid » : un renvoi met à jour, il ne crée pas de doublon)
//   ecritures.csv  : la même liste pour Excel (séparateur « ; », accents corrects)
//
// Réglages (facultatifs) : variable PORT (défaut 8080) et clé d'accès COMPTA_TOKEN,
// ou arguments : node recepteur.js --port=8080 --cle=monMotDePasse
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const argument = (nom) => (process.argv.find((a) => a.startsWith(`--${nom}=`)) || '').split('=').slice(1).join('=');
const PORT = parseInt(argument('port') || process.env.PORT || '8080', 10);
const CLE = argument('cle') || process.env.COMPTA_TOKEN || '';
const DOSSIER = path.join(__dirname, 'donnees');
const FICHIER_JSON = path.join(DOSSIER, 'ecritures.json');
const FICHIER_CSV = path.join(DOSSIER, 'ecritures.csv');
const TAILLE_MAX = 10 * 1024 * 1024;

fs.mkdirSync(DOSSIER, { recursive: true });

const lire = () => {
  try { return JSON.parse(fs.readFileSync(FICHIER_JSON, 'utf8')); } catch (e) { return {}; }
};

const ecrireAtomique = (chemin, contenu) => {
  const temporaire = `${chemin}.tmp`;
  fs.writeFileSync(temporaire, contenu);
  fs.renameSync(temporaire, chemin);
};

const cellule = (v) => {
  const t = String(v ?? '');
  const protege = /^[=+\-@\t\r]/.test(t) ? `'${t}` : t; // évite qu'Excel exécute une formule
  return /[;"\n\r]/.test(protege) ? `"${protege.replace(/"/g, '""')}"` : protege;
};
const nombre = (n) => String(Number(n) || 0).replace('.', ',');

const enregistrer = (donnees) => {
  ecrireAtomique(FICHIER_JSON, JSON.stringify(donnees, null, 2));
  const lignes = Object.values(donnees).sort((a, b) => (a.date + String(a.id)).localeCompare(b.date + String(b.id), 'fr', { numeric: true }));
  const entete = ['Date', 'N° pièce', 'Libellé', 'Référence', 'Type', 'Montant', 'Caisse', 'Banque', 'Appareil', 'Identifiant'];
  const csv = [entete.join(';')].concat(lignes.map((e) => [
    e.date, e.numero, e.libelle, e.reference, e.type === 'recette' ? 'Recette' : 'Dépense',
    nombre(e.montant), nombre(e.caisse), nombre(e.banque), e.appareil, e.uid,
  ].map(cellule).join(';'))).join('\r\n');
  ecrireAtomique(FICHIER_CSV, `\uFEFF${csv}\r\n`); // BOM : Excel lit bien les accents
};

const adressesLocales = () => Object.values(os.networkInterfaces()).flat()
  .filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);

const repondre = (res, code, objet) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(objet));
};

const serveur = http.createServer((req, res) => {
  if (req.method === 'GET') {
    const n = Object.keys(lire()).length;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<meta charset="utf-8"><title>Compta - PC</title><body style="font-family:sans-serif;padding:24px"><h2>✔ Le récepteur Compta fonctionne</h2><p>${n} écriture(s) enregistrée(s).</p><p>Fichiers : <code>${DOSSIER}</code></p></body>`);
    return;
  }
  if (req.method !== 'POST') return repondre(res, 405, { ok: false, erreur: 'Méthode non autorisée' });

  if (CLE && req.headers.authorization !== `Bearer ${CLE}`) {
    console.log(`[${new Date().toLocaleString('fr-FR')}] Refusé : clé d'accès incorrecte`);
    return repondre(res, 401, { ok: false, erreur: "Clé d'accès incorrecte" });
  }

  let taille = 0;
  const morceaux = [];
  req.on('data', (m) => {
    taille += m.length;
    if (taille > TAILLE_MAX) { repondre(res, 413, { ok: false, erreur: 'Envoi trop volumineux' }); req.destroy(); return; }
    morceaux.push(m);
  });
  req.on('end', () => {
    if (res.writableEnded) return;
    let message;
    try { message = JSON.parse(Buffer.concat(morceaux).toString('utf8')); } catch (e) { return repondre(res, 400, { ok: false, erreur: 'JSON invalide' }); }

    if (message.action === 'test') {
      console.log(`[${new Date().toLocaleString('fr-FR')}] Test de connexion depuis ${message.appareil || 'un appareil'}`);
      return repondre(res, 200, { ok: true, message: 'Connexion réussie' });
    }
    if (message.action !== 'sync') return repondre(res, 400, { ok: false, erreur: 'Action inconnue' });

    const donnees = lire();
    let recues = 0;
    for (const e of Array.isArray(message.ecritures) ? message.ecritures : []) {
      if (!e || !e.uid) continue;
      donnees[e.uid] = { ...e, appareil: message.appareil || '' };
      recues += 1;
    }
    let supprimees = 0;
    for (const s of Array.isArray(message.supprimees) ? message.supprimees : []) {
      if (s && donnees[s.uid]) { delete donnees[s.uid]; supprimees += 1; }
    }
    try { enregistrer(donnees); } catch (e) { return repondre(res, 500, { ok: false, erreur: `Écriture impossible : ${e.message}` }); }
    console.log(`[${new Date().toLocaleString('fr-FR')}] ${recues} écriture(s) reçue(s), ${supprimees} supprimée(s) - total ${Object.keys(donnees).length}`);
    repondre(res, 200, { ok: true, recues, supprimees, total: Object.keys(donnees).length });
  });
});

serveur.listen(PORT, '0.0.0.0', () => {
  console.log('Récepteur Compta en marche.');
  console.log('Dans l\'application, saisissez l\'une de ces adresses (Réglages > Connexion au logiciel du PC) :');
  for (const a of adressesLocales()) console.log(`   http://${a}:${PORT}`);
  console.log(CLE ? 'Clé d\'accès : activée.' : 'Clé d\'accès : aucune (conseillé : --cle=motdepasse).');
  console.log(`Les données sont enregistrées dans : ${DOSSIER}`);
  console.log('Laissez cette fenêtre ouverte. Si Windows demande d\'autoriser le réseau, acceptez.');
});
