const galleryFilters = document.querySelector('.gallery-filters');
galleryFilters.addEventListener('click', event => {
  const button = event.target.closest('button[data-category]');
  if (!button) return;
  const category = button.dataset.category;
  const grid = document.getElementById('tiles');
  grid.classList.toggle('is-filtered', category !== 'all');
  for (const filter of galleryFilters.querySelectorAll('button')) {
    filter.setAttribute('aria-pressed', String(filter === button));
  }
  for (const tile of grid.children) {
    tile.hidden = category !== 'all' && tile.dataset.category !== category;
  }
});
for (const input of document.querySelectorAll('.inquiry-choices input[type="checkbox"]')) {
  const mark = document.createElement('i');
  mark.className = 'choice-mark';
  mark.setAttribute('aria-hidden', 'true');
  input.after(mark);
}
