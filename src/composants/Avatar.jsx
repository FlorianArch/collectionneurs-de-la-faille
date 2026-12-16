import { useState } from 'react';
import { useStore } from '../donnees/store.js';
import { portrait } from '../donnees/cartes.js';

const initiale = n => [...(n || '?').trim()][0]?.toUpperCase() || '?';

/** Portrait du champion choisi comme icône ; l'initiale reste dessous si l'image ne charge pas. */
export function Avatar({ nom, icone, className = 'av' }) {
  const versionDD = useStore(s => s.versionDD);
  const [rate, setRate] = useState(false);
  return (
    <span className={className}>
      {initiale(nom)}
      {icone && versionDD && !rate && <img src={portrait(versionDD, icone)} alt="" onError={() => setRate(true)} />}
    </span>
  );
}
