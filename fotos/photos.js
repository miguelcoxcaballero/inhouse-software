(() => {
  'use strict';
  const one = (selector) => document.querySelector(selector);
  if (/Android/i.test(navigator.userAgent)) document.body.classList.add('on-android');
  if (!window.HTMLDialogElement || typeof HTMLDialogElement.prototype.showModal !== 'function') return;

  const panels = new Map();
  for (const section of document.querySelectorAll('.info')) {
    const modal = document.createElement('dialog');
    modal.setAttribute('aria-labelledby', section.getAttribute('aria-labelledby'));
    section.replaceWith(modal);
    modal.append(section);
    panels.set('#' + section.id, modal);
  }
  const viewer = one('.viewer');
  const photos = [...document.querySelectorAll('.strip .photo')];
  const picture = one('.viewer .photo');
  let current = 0;
  const paint = (index) => {
    current = (index + photos.length) % photos.length;
    picture.className = photos[current].className;
    picture.setAttribute('aria-label', photos[current].getAttribute('aria-label').replace(/^Ampliar foto /, 'Foto '));
  };
  const show = (modal) => {
    const open = one('dialog[open]');
    if (open && open !== modal) open.close();
    modal.showModal();
    modal.scrollTop = 0;
  };
  const address = () => {
    const panel = panels.get(location.hash);
    if (panel) show(panel);
    else for (const modal of panels.values()) modal.close();
  };
  document.addEventListener('click', (event) => {
    const target = event.target.closest('a, button, dialog');
    if (!target || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (target.classList.contains('exit')) {
      event.preventDefault();
      target.closest('dialog')?.close();
    } else if (target.matches('dialog') && (target !== viewer || event.target === viewer)) {
      const rect = target.getBoundingClientRect();
      if (target === viewer || event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) target.close();
    } else if (target.matches('a') && panels.has(target.hash)) {
      event.preventDefault();
      show(panels.get(target.hash));
    }
  });
  for (const [key, panel] of panels) {
    panel.addEventListener('close', () => {
      if (location.hash === key) history.replaceState(null, '', location.pathname + location.search);
    });
  }
  window.addEventListener('hashchange', address);
  address();
  photos.forEach((photo, index) => photo.addEventListener('click', () => {
    paint(index);
    show(viewer);
  }));
  one('.previous').addEventListener('click', () => paint(current - 1));
  one('.next').addEventListener('click', () => paint(current + 1));
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') paint(current - 1);
    if (event.key === 'ArrowRight') paint(current + 1);
  });
  let touch = null;
  viewer.addEventListener('touchstart', (e) => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive: true});
  viewer.addEventListener('touchend', (e) => {
    if (!touch || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > 1.5 * Math.abs(dy)) paint(current - Math.sign(dx));
  }, {passive: true});
})();
