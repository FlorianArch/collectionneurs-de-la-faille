import { useState } from 'react';
import { useStore } from '../donnees/store.js';
import { useUi, majUi, toast } from '../donnees/ui.js';
import { APP_VERSION } from '../donnees/config.js';
import { champions, NBSP } from '../donnees/cartes.js';
import { seConnecter, seDeconnecter, rejoindreGroupe, modifierMoi, importerLocal } from '../donnees/firebase.js';
import { Fenetre } from './Fenetre.jsx';
import { Avatar } from './Avatar.jsx';
import { Icone } from './Icone.jsx';

const connexion = () => seConnecter().catch(e => toast('Connexion impossible : ' + (e.code || 'erreur')));
export { connexion };

function LienNotes({ fermer }) {
  return <a href="#" onClick={e => { e.preventDefault(); fermer(); majUi({ notifs: 'notes' }); }}>Notes de version</a>;
}

function ChoixIcone({ retour }) {
  const cartes = useStore(s => s.cartes), me = useStore(s => s.me);
  const choisir = k => { modifierMoi({ icon: k }); retour(); toast('Icône enregistrée'); };
  return (
    <div className="icgrid">
      {champions(cartes).map(([ch, k]) => (
        <button key={k} aria-pressed={me.icon === k} title={ch} onClick={() => choisir(k)}>
          <Avatar nom={ch} icone={k} /><small>{ch}</small>
        </button>
      ))}
    </div>
  );
}

export function Compte() {
  const ouvert = useUi(s => s.compte);
  const user = useStore(s => s.user), me = useStore(s => s.me), membre = useStore(s => s.membre);
  const potes = useStore(s => s.potes), importN = useStore(s => s.importN);
  const [icones, setIcones] = useState(false);
  const [code, setCode] = useState('');
  const [importEnCours, setImportEnCours] = useState(false);
  if (!ouvert) return null;
  const fermer = () => { setIcones(false); majUi({ compte: false }); };

  if (!user) return (
    <Fenetre titre="Connexion" onFermer={fermer} largeur={520}>
      <div style={{ display: 'flex', gap: 'var(--e2)', flexWrap: 'wrap' }}>
        <button className="btn pri" onClick={connexion}>Se connecter avec Google</button>
        <button className="btn ter" onClick={fermer}>Fermer</button>
      </div>
      <p className="note">Version {APP_VERSION} bêta · <LienNotes fermer={fermer} /></p>
    </Fenetre>
  );

  if (icones) return (
    <Fenetre onFermer={fermer} largeur={520}
      entete={<div style={{ display: 'flex', alignItems: 'center', gap: 'var(--e2)' }}><button className="btn ter" aria-label="Retour" onClick={() => setIcones(false)}><Icone n="left" /></button><h2>Choisis ton icône</h2></div>}>
      <ChoixIcone retour={() => setIcones(false)} />
    </Fenetre>
  );

  const nom = (me.name || user.displayName || '').trim();
  const rejoindre = async () => {
    if (!code.trim()) return;
    if (await rejoindreGroupe(code)) toast('Tu as rejoint le groupe'); else toast('Code refusé, vérifie-le auprès du groupe');
  };
  const importer = async () => { setImportEnCours(true); const n = await importerLocal(); toast(n + ' éléments importés'); setImportEnCours(false); };
  const nomsPotes = Object.values(potes).map(f => f.name);

  return (
    <Fenetre titre="Mon compte" onFermer={fermer} largeur={520}>
      <div className="icme"><Avatar nom={nom} icone={me.icon} /><button className="btn" onClick={() => setIcones(true)}><Icone n="edit" />Changer d’icône</button></div>
      <label className="lbl">Pseudo
        <input maxLength={30} defaultValue={me.name || ''} onBlur={e => { const v = e.target.value.trim(); if (v && v !== me.name) modifierMoi({ name: v }); }} />
      </label>
      <label className="ck"><input type="checkbox" checked={!!me.shared} onChange={e => modifierMoi({ shared: e.target.checked })} />Partager ma collection et mes decks</label>
      {membre
        ? <p className="note">{nomsPotes.length ? 'Partagent leur collection' + NBSP + ': ' + nomsPotes.join(', ') : 'Membre du groupe'}</p>
        : <div className="lbl"><label htmlFor="gcode">Code du groupe</label>
          <div style={{ display: 'flex', gap: 'var(--e2)' }}>
            <input id="gcode" autoComplete="off" style={{ flex: 1 }} value={code} onChange={e => setCode(e.target.value)} />
            <button className="btn" onClick={rejoindre}>Rejoindre</button>
          </div></div>}
      {importN > 0 && <div><button className="btn pri" disabled={importEnCours} onClick={importer}>Importer les données de cet appareil</button></div>}
      <div style={{ display: 'flex', gap: 'var(--e2)', flexWrap: 'wrap' }}>
        <button className="btn" onClick={() => { seDeconnecter(); fermer(); }}>Se déconnecter</button>
        <button className="btn ter" onClick={fermer}>Fermer</button>
      </div>
      <p className="note">Connecté avec {user.email || ''}<br />Version {APP_VERSION} bêta · <LienNotes fermer={fermer} /></p>
    </Fenetre>
  );
}
