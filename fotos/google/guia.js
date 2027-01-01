(() => {
  const steps = [...document.querySelectorAll('article')];
  const current = () => steps.find(step => step.matches(':target')) ?? steps[0];
  const focusHeading = () => {
    current().querySelector('h2').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', focusHeading);
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const step = current();
    // Follow this route, even when the next article in the file belongs
    // to the other import method. Never leave the guide on an arrow key.
    const link = step.querySelector(event.key === 'ArrowLeft'
      ? 'nav a:not(.primary):first-child[href^="#"]'
      : 'nav a.primary[href^="#"]');
    if (link) {
      event.preventDefault();
      location.hash = link.hash;
    }
  });
})();
