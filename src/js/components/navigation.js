/** Header behaviour: mobile menu, mobile search row, current section, back to top. */
export function createNavigation({ header, toTop }) {
  const nav = header.querySelector('[data-nav]');
  const searchInput = header.querySelector('[data-search] input');
  const panels = {
    nav: header.querySelector('[data-nav-toggle]'),
    search: header.querySelector('[data-search-toggle]'),
  };

  /** Open one panel ("nav" or "search") and close the other; null closes both. */
  function openPanel(name) {
    for (const [key, toggle] of Object.entries(panels)) {
      toggle.setAttribute('aria-expanded', String(key === name));
      header.classList.toggle(`is-${key}-open`, key === name);
    }
  }
  const isOpen = (name) => panels[name].getAttribute('aria-expanded') === 'true';

  panels.nav.addEventListener('click', () => openPanel(isOpen('nav') ? null : 'nav'));
  panels.search.addEventListener('click', () => {
    const willOpen = !isOpen('search');
    openPanel(willOpen ? 'search' : null);
    if (willOpen) searchInput.focus({ preventScroll: true });
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) openPanel(null);
  });
  document.addEventListener('click', (event) => {
    if (isOpen('nav') && !header.contains(event.target)) openPanel(null);
  });
  header.addEventListener('keydown', (event) => {
    const open = Object.keys(panels).find(isOpen);
    if (event.key === 'Escape' && open) {
      openPanel(null);
      panels[open].focus();
    }
  });

  // Chrome drops an anchor jump made while the page is still scrolling to
  // another one. Asking again on the next frame makes the last click win.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link) requestAnimationFrame(() => document.querySelector(link.hash).scrollIntoView());
  });

  // Highlight the link of the section crossing the upper part of the screen.
  const links = [...nav.querySelectorAll('a')];
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach((link) => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-35% 0px -60% 0px' });
  links.forEach((link) => observer.observe(document.querySelector(link.hash)));

  // Show "back to top" once the hero has scrolled away.
  new IntersectionObserver(([entry]) => {
    toTop.classList.toggle('is-visible', !entry.isIntersecting);
  }).observe(document.querySelector('#home'));

  return { openSearch: () => openPanel('search') };
}
