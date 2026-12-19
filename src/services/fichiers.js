// fichiers.js - Fabrique de vrais fichiers (PDF, Word, CSV) puis ouverture du partage natif
// (enregistrer dans Fichiers, envoyer par WhatsApp / e-mail, imprimer...).
import * as FileSystem from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const partager = async (uri, { mimeType, UTI, titre }) => {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Le partage de fichiers n'est pas disponible sur cet appareil (essayez sur un téléphone).");
  }
  await Sharing.shareAsync(uri, { mimeType, UTI, dialogTitle: titre });
};

const cheminTemporaire = async (nom) => {
  const chemin = FileSystem.cacheDirectory + nom;
  await FileSystem.deleteAsync(chemin, { idempotent: true });
  return chemin;
};

// PDF A4 paysage généré à partir du HTML
export const exporterPdf = async (html, nom) => {
  const { uri } = await Print.printToFileAsync({ html, width: 842, height: 595 });
  const chemin = await cheminTemporaire(nom);
  await FileSystem.moveAsync({ from: uri, to: chemin });
  await partager(chemin, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', titre: nom });
};

const exporterTexte = async (contenu, nom, options) => {
  const chemin = await cheminTemporaire(nom);
  await FileSystem.writeAsStringAsync(chemin, contenu, { encoding: FileSystem.EncodingType.UTF8 });
  await partager(chemin, { ...options, titre: nom });
};

export const exporterWord = (html, nom) =>
  exporterTexte(html, nom, { mimeType: 'application/msword', UTI: 'com.microsoft.word.doc' });

export const exporterCsv = (csv, nom) =>
  exporterTexte(csv, nom, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text' });
