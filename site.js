// Tabs: without this script every lesson shows, one under the other.
document.querySelectorAll('[data-switch]').forEach((sw) => {
  const tabs = [...sw.querySelectorAll('[role="tab"]')];
  const show = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus({ preventScroll: true });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  show(tabs[0]);
});

// The lockin recording loops for 13 seconds, so it gets a pause button.
document.querySelectorAll('[data-gif-toggle]').forEach((btn) => {
  const img = btn.closest('figure').querySelector('img');
  const set = (paused) => {
    img.src = paused ? img.dataset.still : img.dataset.anim;
    btn.textContent = paused ? 'Play' : 'Pause';
    btn.setAttribute('aria-pressed', paused);
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) set(true);
  btn.addEventListener('click', () => set(btn.getAttribute('aria-pressed') !== 'true'));
});
