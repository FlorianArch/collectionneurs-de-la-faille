import { useStore } from '../donnees/store.js';
import { choisirLangue } from '../donnees/noms.js';

/** Drapeaux : noms et effets des cartes en français ou en anglais. */
export function Langues() {
  const langue = useStore(s => s.langue);
  const bouton = (l, nom, drapeau) => (
    <button aria-pressed={langue === l} aria-label={nom} title={nom} onClick={() => choisirLangue(l)}>{drapeau}</button>
  );
  return (
    <div className="langs" role="group" aria-label="Langue des cartes">
      {bouton('fr', 'Cartes en français', <svg viewBox="0 0 60 40"><rect data-lang="fr" width="20" height="40" fill="#0055a4" /><rect data-lang="fr" x="20" width="20" height="40" fill="#fff" /><rect data-lang="fr" x="40" width="20" height="40" fill="#ef4135" /></svg>)}
      {bouton('en', 'Cartes en anglais', <svg viewBox="0 0 60 40"><rect data-lang="en" width="60" height="40" fill="#012169" /><path data-lang="en" d="M0 0l60 40M60 0L0 40" stroke="#fff" strokeWidth="8" /><path data-lang="en" d="M0 0l60 40M60 0L0 40" stroke="#c8102e" strokeWidth="3" /><path data-lang="en" d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="12" /><path data-lang="en" d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="7" /></svg>)}
    </div>
  );
}
