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
