// Données communes aux maquettes : vraies cartes, collection fictive.
window.M=(async()=>{
  const C=await (await fetch('../cards.json')).json();
  const base=C.filter(c=>!c.v);
  let s=7;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
  const own={};base.forEach(c=>{const r=rnd();if(r<.35)own[c.i]=r<.08?3:r<.18?2:1});
  const bg=c=>`url(../s/${c.sp[0]}.webp) ${(c.sp[1]%10)*100/9}% ${Math.floor(c.sp[1]/10)*100/9}%/1000% 1000% no-repeat`;
  const eur=v=>v==null?'':v.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
  const price=c=>c.px?(c.px.trend??c.px.avg30??null):null;
  const esc=t=>String(t??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  return {C,base,own,bg,eur,price,esc};
})();
