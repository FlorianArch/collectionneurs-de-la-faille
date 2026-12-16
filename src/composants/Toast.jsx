import { useEffect, useState } from 'react';
import { useUi, majUi } from '../donnees/ui.js';

/** Message en bas d'écran ; reste 1,8 s, ou 4,5 s quand il propose « Annuler ». */
export function Toast() {
  const t = useUi(s => s.toast);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!t) return;
    setVisible(true);
    const h = setTimeout(() => setVisible(false), t.annuler ? 4500 : 1800);
    return () => clearTimeout(h);
  }, [t]);
  const annuler = () => { const f = t?.annuler; setVisible(false); majUi({ toast: { ...t, annuler: null } }); f?.(); };
  return (
    <div className={'toast' + (visible ? ' on' : '') + (visible && t?.annuler ? ' act' : '')} role="status">
      {t?.message}
      {t?.annuler && <button onClick={annuler}>Annuler</button>}
    </div>
  );
}
