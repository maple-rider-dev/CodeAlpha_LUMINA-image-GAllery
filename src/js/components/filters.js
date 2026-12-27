import { categories } from '../data/categories.js';
import { el, icon } from '../lib/dom.js';

/** Filter buttons with live counts. */
export function createFilters(container, { onSelect }) {
  const options = [
    { view: { type: 'all' }, label: 'All' },
    ...categories.map(({ id, label }) => ({ view: { type: 'category', id }, label })),
    { view: { type: 'saved' }, label: 'Saved' },
  ];

  const buttons = options.map(({ view, label }) => {
    const count = el('span', { class: 'filter__count' });
    const button = el('button', { class: `filter filter--${view.type}`, type: 'button' }, label, ' ', count);
    if (view.type === 'saved') button.prepend(icon('heart'));
    button.addEventListener('click', () => onSelect(view));
    container.append(button);
    return { view, button, count };
  });

  let activeButton = null;

  return {
    /** @param countFor (view) => number of matches with the current search */
    update(activeView, countFor) {
      for (const { view, button, count } of buttons) {
        const isActive = view.type === activeView.type && view.id === activeView.id;
        button.setAttribute('aria-pressed', String(isActive));
        count.textContent = countFor(view);
        if (isActive && button !== activeButton) {
          activeButton = button;
          // On small screens the row scrolls sideways; keep the choice in sight.
          container.scrollTo({ left: button.offsetLeft - (container.clientWidth - button.offsetWidth) / 2 });
        }
      }
      if (activeView.type === 'collection') activeButton = null;
    },
  };
}
