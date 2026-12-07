const mobileNav=q('#mobile-nav');
const menu=q('.menu');
function toggleMenu(open){
  mobileNav.hidden=!open;
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Zatvori navigaciju':'Otvori navigaciju');
}
menu.addEventListener('click',()=>toggleMenu(mobileNav.hidden));
mobileNav.addEventListener('click',()=>toggleMenu(false));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!mobileNav.hidden){toggleMenu(false);menu.focus();}});
matchMedia('(min-width:681px)').addEventListener('change',event=>{if(event.matches) toggleMenu(false)});
