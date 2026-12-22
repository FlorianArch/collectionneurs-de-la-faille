// Fil à part pour la reconnaissance : l'image de la caméra reste fluide pendant le calcul.
import { APP_VERSION } from './config.js';
import { lireBase, chercher, jumelles } from './empreinte.js';

let base = null;
const chargement = fetch('/empreintes.bin?v=' + APP_VERSION)
  .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
  .then(t => { base = lireBase(t); postMessage({ pret: true }); })
  .catch(() => postMessage({ erreur: true }));

onmessage = async ({ data: { image, cadre } }) => {
  await chargement;
  if (!base) return;
  const trouvees = chercher(image, cadre, base).slice(0, 12);
  postMessage({ trouvees, versions: jumelles(trouvees[0].id, base) });
};
