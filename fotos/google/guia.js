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
    const move = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const next = steps[steps.indexOf(current()) + move];
    if (move && next) {
      event.preventDefault();
      location.hash = next.id;
    }
  });
})();
