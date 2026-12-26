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

// Anchor links (See the work, Contact, the fix index) glide down instead of jumping.
// The browser's own smooth scroll is too quick and can't be slowed with CSS, so this
// sets its own pace: longer for longer distances. Scrolling, a key or a tap stops it.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let frame = 0;
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((e) => addEventListener(e, stop, { passive: true }));

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href*="#"]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(link.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();

    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const from = scrollY;
    const to = Math.min(target.getBoundingClientRect().top + scrollY - pad, document.documentElement.scrollHeight - innerHeight);
    const duration = Math.min(1150, Math.max(600, Math.abs(to - from) * 0.5));
    const start = performance.now();
    stop();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      scrollTo(0, from + (to - from) * ease(t));
      frame = t < 1 ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);

    history.pushState(null, '', url.hash);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
})();
