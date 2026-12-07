(() => {
  const trigger = document.querySelector('.video-trigger');
  const dialog = document.getElementById('wash-video-dialog');
  const video = document.getElementById('wash-video');
  trigger.addEventListener('click', () => {
    if (!video.hasAttribute('src')) video.src = 'pranje-staze.mp4';
    dialog.showModal();
    video.play().catch(() => {});
  });
  dialog.querySelector('.wash-video-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => video.pause());
})();
