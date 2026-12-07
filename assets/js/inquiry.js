const inquiry = document.getElementById('inquiry');
const inquiryError = document.getElementById('inquiry-error');
const choices = [...inquiry.querySelectorAll('input[type=checkbox]')];
const place = document.getElementById('inquiry-place');
const other = document.getElementById('inquiry-other');
const otherPanel = document.getElementById('other-service');
const otherText = document.getElementById('inquiry-other-text');

other.addEventListener('change', () => {
  otherPanel.hidden = !other.checked;
  otherText.disabled = !other.checked;
  otherText.required = other.checked;
  otherText.setCustomValidity('');
});
otherText.addEventListener('input', () => otherText.setCustomValidity(''));

inquiry.addEventListener('change', () => {
  if (choices.some(choice => choice.checked)) inquiryError.hidden = true;
});
place.addEventListener('input', () => place.setCustomValidity(''));
inquiry.addEventListener('submit', event => {
  event.preventDefault();
  const selected = choices.filter(choice => choice.checked).map(choice => choice.value);
  if (!selected.length) {
    inquiryError.hidden = false;
    choices[0].focus();
    return;
  }
  const location = place.value.trim();
  if (!location) {
    place.setCustomValidity('Unesi mjesto radova.');
    place.reportValidity();
    return;
  }
  if (other.checked) {
    const description = otherText.value.trim();
    if (!description) {
      otherText.setCustomValidity('Opiši drugu uslugu.');
      otherText.reportValidity();
      return;
    }
    selected[selected.indexOf(other.value)] = 'Drugo: ' + description;
  }
  const notes = document.getElementById('inquiry-notes').value.trim();
  const lines = ['Pozdrav! Zanimaju me usluge ED Exteria.', 'Usluge: ' + selected.join(', '), 'Mjesto radova: ' + location];
  if (notes) lines.push('Napomena: ' + notes);
  const message = lines.join('\n');
  const preview = document.getElementById('inquiry-preview');
  document.getElementById('inquiry-message').textContent = message;
  document.getElementById('inquiry-whatsapp').href = 'https://wa.me/38763226751?text=' + encodeURIComponent(message);
  preview.showModal();
});

const workDialog = document.getElementById('viewer');
workDialog.querySelector('.project-inquiry').addEventListener('click', event => {
  event.preventDefault();
  const project = projects.find(project => project.title === document.getElementById('view-title').textContent);
  const option = project && choices.find(choice => choice.value === cleaningService(project));
  if (option) option.checked = true;
  inquiryError.hidden = true;
  workDialog.close();
  requestAnimationFrame(() => {
    inquiry.scrollIntoView({block:'start'});
    place.focus({preventScroll:true});
  });
});
