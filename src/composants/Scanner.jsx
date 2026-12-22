import { useEffect, useRef, useState } from 'react';
import { lire, useStore } from '../donnees/store.js';
import { useUi, majUi } from '../donnees/ui.js';
import { NBSP, nomAffiche } from '../donnees/cartes.js';
import { RATIO } from '../donnees/empreinte.js';
import { Fenetre } from './Fenetre.jsx';
import { Icone } from './Icone.jsx';
import { Visuel } from './Visuel.jsx';

// Image envoyée à la reconnaissance : la carte y fait 64 px de large, avec un peu de marge autour.
const LARGEUR = 100, HAUTEUR = 130, CARTE = 64;
const CADRE = { x: LARGEUR / 2, y: HAUTEUR / 2, g: CARTE };
// Réglages de décision : ressemblance minimale, écart avec la carte suivante (net ou léger), points à réunir.
const SCORE_MIN = .6, ECART_NET = .08, ECART_LEGER = .04, POINTS = 4, VIDES_POUR_OUBLIER = 3;

const ERREURS = {
  NotAllowedError: 'La caméra est bloquée. Autorise-la pour ce site dans les réglages du navigateur.',
  NotFoundError: 'Aucune caméra sur cet appareil.',
  donnees: 'Le scanner n’a pas pu se charger. Vérifie ta connexion.',
};

/** Découpe dans la vidéo la zone du cadre affiché (la vidéo remplit le viseur, ses bords sont rognés). */
function capturer(video, cadre, moyen, petit) {
  const v = video.getBoundingClientRect(), c = cadre.getBoundingClientRect();
  const ech = Math.max(v.width / video.videoWidth, v.height / video.videoHeight);
  const l = c.width / ech * LARGEUR / CARTE, h = l * HAUTEUR / LARGEUR;
  const x = (c.left + c.width / 2 - v.left - v.width / 2) / ech + video.videoWidth / 2;
  const y = (c.top + c.height / 2 - v.top - v.height / 2) / ech + video.videoHeight / 2;
  moyen.clearRect(0, 0, LARGEUR * 4, HAUTEUR * 4);
  moyen.drawImage(video, x - l / 2, y - h / 2, l, h, 0, 0, LARGEUR * 4, HAUTEUR * 4);
  petit.drawImage(moyen.canvas, 0, 0, LARGEUR, HAUTEUR);
  return petit.getImageData(0, 0, LARGEUR, HAUTEUR);
}

function toile(l, h) {
  const c = document.createElement('canvas');
  c.width = l; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingQuality = 'high';
  return x;
}

/** Ouvre la carte scannée ; en français, un nom que personne n'a encore validé passe d'abord par sa validation. */
function ouvrir(id) {
  const { langue, parId } = lire();
  majUi(langue === 'fr' && !parId[id].valide ? { nomFr: { id, scan: true } } : { fiche: id });
}

/** Scanner : la caméra lit la carte placée dans le cadre et ouvre sa fiche. */
export default function Scanner() {
  const video = useRef(null), cadre = useRef(null);
  const [erreur, setErreur] = useState('');
  const [pret, setPret] = useState(false);
  const [vue, setVue] = useState(null);       // carte la plus probable (identifiant)
  const [choix, setChoix] = useState(null);   // versions presque identiques à départager
  const parId = useStore(s => s.parId), ouverte = useUi(s => s.fiche || s.nomFr?.id);
  const pause = useRef(false);
  pause.current = !!ouverte || !!choix;

  const avant = useRef(null);
  useEffect(() => {
    if (avant.current && !ouverte) { setChoix(null); setVue(null); } // fiche refermée : on passe à la carte suivante
    avant.current = ouverte;
  }, [ouverte]);

  useEffect(() => {
    let fini = false, flux = null, minuteur = 0, base = false;
    let points = 0, nom = '', derniere = '', vides = 0;
    const moyen = toile(LARGEUR * 4, HAUTEUR * 4), petit = toile(LARGEUR, HAUTEUR);
    const travail = new Worker(new URL('../donnees/scanner.worker.js', import.meta.url), { type: 'module' });

    travail.onerror = () => { if (!fini) setErreur('donnees'); };

    const suite = () => { minuteur = setTimeout(analyser, 80); };
    function analyser() {
      const v = video.current;
      if (!v || !base || pause.current || document.hidden || v.readyState < 2) { suite(); return; }
      travail.postMessage({ image: capturer(v, cadre.current, moyen, petit), cadre: CADRE });
    }
    function decider({ trouvees, versions }) {
      const p = lire().parId, l = trouvees.filter(t => p[t.id]);
      if (!l.length) return;
      const nomDe = t => p[t.id].n, un = l[0], ecart = un.score - (l.find(t => nomDe(t) !== nomDe(un))?.score ?? 0);
      const gain = un.score < SCORE_MIN ? 0 : ecart > ECART_NET ? 2 : ecart > ECART_LEGER ? 1 : 0;
      if (!gain) {
        points = 0;
        if (++vides >= VIDES_POUR_OUBLIER) { derniere = ''; setVue(null); }
        return;
      }
      vides = 0;
      if (nomDe(un) === derniere) return; // la carte qu'on vient de scanner est encore dans le cadre
      const confirmee = nomDe(un) === nom;
      points = confirmee ? points + gain : gain;
      nom = nomDe(un);
      if (confirmee) setVue(un.id); // nom affiché seulement s'il revient deux fois de suite : il ne clignote pas
      if (points < POINTS) return;
      points = 0;
      derniere = nom;
      const proches = versions.filter(id => p[id]);
      if (proches.length > 1) setChoix(proches);
      else ouvrir(un.id);
    }
    travail.onmessage = ({ data }) => {
      if (fini) return;
      if (data.erreur) { setErreur('donnees'); return; }
      if (data.pret) { base = true; setPret(true); return; }
      if (!pause.current) decider(data);
      suite();
    };

    async function allumer() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NotFoundError' });
        const f = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } });
        if (fini) { f.getTracks().forEach(t => t.stop()); return; }
        flux = f;
        video.current.srcObject = f;
        await video.current.play().catch(() => {});
      } catch (e) { if (!fini) setErreur(ERREURS[e.name] ? e.name : 'NotFoundError'); }
    }
    // au retour dans l'appli, certains téléphones ont coupé la caméra : on la rallume
    const retour = () => { if (!document.hidden && flux?.getTracks().some(t => t.readyState === 'ended')) allumer(); };
    document.addEventListener('visibilitychange', retour);
    allumer();
    analyser();
    return () => {
      fini = true;
      clearTimeout(minuteur);
      document.removeEventListener('visibilitychange', retour);
      travail.terminate();
      flux?.getTracks().forEach(t => t.stop());
    };
  }, []);

  const fermer = () => majUi({ scanner: false });
  const chercherParNom = () => { fermer(); setTimeout(() => document.querySelector('.cbar input')?.focus(), 50); };

  return (
    <Fenetre titre="Scanner" onFermer={fermer} largeur={520} contenu="scan">
      {erreur ? (
        <div className="vide">{ERREURS[erreur]}<button className="btn" onClick={chercherParNom}><Icone n="search" />Chercher par nom</button></div>
      ) : (
        <div className={'viseur' + (choix ? ' plie' : '')}>
          <video ref={video} playsInline muted />
          <div ref={cadre} className={'cadre' + (vue ? ' vu' : '')} style={{ aspectRatio: `1 / ${RATIO}` }} />
        </div>
      )}
      {!erreur && !choix && (
        <div className="scan-etat" role="status">
          {!pret ? 'Chargement…' : vue ? <b>{nomAffiche(parId[vue])}</b> : 'Place la carte dans le cadre'}
        </div>
      )}
      {choix && (
        <div className="scan-choix">
          <div className="scan-tete"><b>Quelle version{NBSP}?</b><button className="btn ter" onClick={() => setChoix(null)}>Reprendre</button></div>
          <div className="scan-liste">
            {choix.map(id => (
              <button key={id} onClick={() => ouvrir(id)}>
                <Visuel carte={parId[id]} as="i" immediat /><span>{parId[id].c}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </Fenetre>
  );
}
