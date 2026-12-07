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
