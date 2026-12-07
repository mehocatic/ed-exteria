const sources = {"cazin.webp": "assets/gallery/cazin.webp", "green-pair.webp": "assets/gallery/green-pair.webp", "krov.webp": "assets/gallery/krov.webp", "namjestaj.webp": "assets/gallery/namjestaj.webp", "plocnik.webp": "assets/gallery/plocnik.webp", "orange-pair.webp": "assets/gallery/orange-pair.webp", "pale-pair.webp": "assets/gallery/pale-pair.webp", "yellow-pair.webp": "assets/gallery/yellow-pair.webp", "lawn.webp": "assets/gallery/lawn.webp", "hedge.webp": "assets/gallery/hedge.webp", "sofa.webp": "assets/gallery/sofa.webp"};
const projects = [
  {
    "title": "Narandžasta fasada",
    "label": "Pranje fasade · Prije i poslije",
    "cover": "orange-pair.webp",
    "full": "orange-pair.webp",
    "alt": "Narandžasta kuća: lijevo fasada s tamnim naslagama, desno nakon pranja"
  },
  {
    "title": "Svijetla fasada",
    "label": "Pranje fasade · Prije i poslije",
    "cover": "pale-pair.webp",
    "full": "pale-pair.webp",
    "alt": "Svijetla porodična kuća prije i poslije pranja"
  },
  {
    "title": "Žuta fasada",
    "label": "Pranje fasade · Prije i poslije",
    "cover": "yellow-pair.webp",
    "full": "yellow-pair.webp",
    "alt": "Žuta porodična kuća prije i poslije pranja"
  },
  {
    "title": "Krov u Velikoj Kladuši",
    "label": "Pranje crijepa",
    "cover": "krov.webp",
    "full": "krov.webp",
    "alt": "Pranje crijepa u Velikoj Kladuši"
  },
  {
    "title": "Popločana staza",
    "label": "Pranje vanjskih površina",
    "cover": "plocnik.webp",
    "full": "plocnik.webp",
    "alt": "Pranje popločane staze"
  },
  {
    "title": "Garnitura",
    "label": "Dubinsko čišćenje namještaja",
    "cover": "sofa.webp",
    "full": "sofa.webp",
    "alt": "Plava tapacirana ugaona garnitura"
  },
  {
    "title": "Održavanje travnjaka",
    "label": "Košenje trave",
    "cover": "lawn.webp",
    "full": "lawn.webp",
    "alt": "Travna površina uz prilaz"
  },
  {
    "title": "Uređivanje živice",
    "label": "Održavanje zelenila",
    "cover": "hedge.webp",
    "full": "hedge.webp",
    "alt": "Oblikovana živica uz cestu"
  },
  {
    "title": "Fasada u Cazinu",
    "label": "Pranje porodične kuće",
    "cover": "cazin.webp",
    "full": "cazin.webp",
    "alt": "Svijetla fasada porodične kuće u Cazinu"
  }
];
const services = [
  ['Kako izgleda pranje fasade?', 'Peremo vanjske zidove porodičnih kuća i većih objekata. Na fotografiji zelene kuće možete povući klizač i vidjeti gdje su prije pranja bili tamni tragovi ispod prozora.'],
  ['Perete li i krovove?', 'Da. U galeriji je prikazan primjer pranja crijepa u Velikoj Kladuši. Za upit pošaljite fotografiju krova i mjesto gdje se objekat nalazi.'],
  ['Perete li dvorišta i prilaze?', 'Da. Peremo dvorišta, betonske prilaze, staze i popločane površine. Za upit pošaljite fotografiju površine.'],
  ['Kosite li travu?', 'Kosimo travnjake i zelene površine oko kuća i objekata. Pošaljite fotografiju ili okvirnu površinu travnjaka za dogovor.'],
  ['Uređujete li živicu?', 'Da. Uređujemo i oblikujemo živicu. Za dogovor su korisne fotografija, okvirna dužina i visina živice.'],
  ['Šta obuhvata dubinsko čišćenje?', 'Čistimo tapacirane površine namještaja, poput sjedišta i naslona ugaonih garnitura. Za dogovor nam pošaljite fotografiju namještaja.']
];
const q = selector => document.querySelector(selector);
const comparison = q('.comparison');
const range = q('.range');
function setSplit(value) {
  range.value = value;
  comparison.style.setProperty('--split',value+'%');
  range.setAttribute('aria-valuetext',value+' posto prikaza prije pranja');
}
range.addEventListener('input',()=>setSplit(range.value));
setSplit(range.value);
for (const tag of comparison.querySelectorAll('[data-split]')) {
  tag.addEventListener('click',()=>setSplit(tag.dataset.split));
}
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
const viewer=q('#viewer');
let viewed=0;
function showProject(index){
  const visible = [...document.querySelectorAll('#tiles .tile')].map((tile, pos) => tile.hidden ? -1 : pos).filter(pos => pos !== -1);
  const direction = index < viewed ? -1 : 1;
  viewed = visible.includes(index) ? index : visible[(visible.indexOf(viewed) + direction + visible.length) % visible.length];
  const project=projects[viewed];
  q('#view-img').src=sources[project.full];
  q('#view-img').alt=project.alt;
  q('#view-title').textContent=project.title;
  q('#position').textContent=(visible.indexOf(viewed)+1)+' / '+visible.length;
}
function cleaningService(project) {
  if (project.cover === 'plocnik.webp') return 'Pranje betona i dvorišta';
  const title = project.title.toLowerCase();
  if (title.includes('krov')) return 'Pranje krova';
  if (title.includes('živic')) return 'Uređivanje živice';
  if (/trav|košen/.test(title)) return 'Košenje trave';
  if (/garnitur|kauč|namještaj|sofa|trosjed/.test(title)) return 'Dubinsko čišćenje namještaja';
  return 'Pranje fasade';
}
projects.forEach((project,index)=>{
  const tile=document.createElement('button');
  tile.className = index === 0 ? 'tile tile-featured' : 'tile';
  if (project.cover.endsWith('-pair.webp')) tile.classList.add('tile-pair');
  tile.setAttribute('aria-label','Otvori rad — '+project.title);
  tile.innerHTML='<span class="tile-frame"><img loading="lazy" alt=""></span><span class="tile-meta"><small></small><span class="tile-title"></span></span><span aria-hidden="true" class="expand">+</span>';
  tile.querySelector('img').src=sources[project.cover];
  tile.querySelector('.tile-title').textContent=project.title;
  const service = cleaningService(project);
  tile.dataset.category = {
    'Pranje fasade':'facade', 'Pranje krova':'roof', 'Dubinsko čišćenje namještaja':'furniture'
  }[service] || 'yard';
  tile.querySelector('small').textContent=project.label;
  tile.addEventListener('click',()=>{
    showProject(index);
    viewer.showModal();
    document.body.classList.add('locked');
  });
  q('#tiles').append(tile);
});
q('.close').addEventListener('click',()=>viewer.close());
q('#prev').addEventListener('click',()=>showProject(viewed-1));
q('#next').addEventListener('click',()=>showProject(viewed+1));
viewer.addEventListener('close',()=>document.body.classList.remove('locked'));
viewer.addEventListener('click',event=>{
  if(event.target!==viewer) return;
  const box=viewer.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom) viewer.close();
});
viewer.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft') showProject(viewed-1);
  if(event.key==='ArrowRight') showProject(viewed+1);
});
const rows=q('#rows');
services.forEach(([question, answer], index) => {
  const row = document.createElement('div');
  row.className = 'service-item';
  row.innerHTML = '<h3><button type="button" aria-expanded="false"><span class="row-title"></span><span class="sign" aria-hidden="true">+</span></button></h3><div class="answer-panel" inert><div><p></p></div></div>';
  const button = row.querySelector('button');
  const panel = row.querySelector('.answer-panel');
  panel.id = 'usluga-' + index;
  panel.querySelector('p').textContent = answer;
  button.setAttribute('aria-controls', panel.id);
  button.querySelector('.row-title').textContent = question;
  button.addEventListener('click', () => {
    const opening = button.getAttribute('aria-expanded') === 'false';
    for (const item of rows.children) {
      const active = opening && item === row;
      item.querySelector('button').setAttribute('aria-expanded', String(active));
      item.querySelector('.answer-panel').inert = !active;
      item.classList.toggle('open', active);
    }
  });
  rows.append(row);
});
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{for(const item of entries){if(item.isIntersecting){item.target.classList.add('revealed');observer.unobserve(item.target)}}},{threshold:.12});
  document.querySelectorAll('.section-head,.tile,.wash,.contact-grid').forEach(node=>observer.observe(node));
}
