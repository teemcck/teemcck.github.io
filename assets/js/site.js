// Small behaviours shared by every page.

// Filter chips: <div class="filters" data-filter-group="NAME"> with buttons that
// carry data-filter="all|games|systems". Items in the same group are marked
// data-filter-item="NAME" data-tags="games".
document.querySelectorAll('[data-filter-group]').forEach((bar) => {
  const group = bar.dataset.filterGroup;
  const buttons = bar.querySelectorAll('[data-filter]');
  const items = document.querySelectorAll('[data-filter-item="' + group + '"]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const want = btn.dataset.filter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      items.forEach((item) => {
        const tags = (item.dataset.tags || '').split(/\s+/);
        item.hidden = want !== 'all' && !tags.includes(want);
      });
    });
  });
});

// Devlog post table of contents: highlight the section you're reading.
(() => {
  const links = [...document.querySelectorAll('.toc a[href^="#"]')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const targets = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  const visible = new Set();
  const update = () => {
    const first = targets.find((t) => visible.has(t));
    if (!first) return;
    links.forEach((a) => a.classList.toggle('is-active', a === byId.get(first.id)));
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    update();
  }, { rootMargin: '-90px 0px -55% 0px' });
  targets.forEach((t) => io.observe(t));
})();

// Home page nav: underline the link for the section currently on screen.
(() => {
  const links = [...document.querySelectorAll('.site-nav__links a[href^="#"]')];
  const sections = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  if (!sections.length) return;
  let ticking = false;
  const mark = () => {
    ticking = false;
    let current = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s; });
    links.forEach((a) => a.classList.toggle('is-active', !!current && a.hash === '#' + current.id));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
  mark();
})();
