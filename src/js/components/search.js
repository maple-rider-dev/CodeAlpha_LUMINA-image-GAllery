const DEBOUNCE_MS = 140;

/** Search field: live results, clear button, "/" shortcut. */
export function createSearch(form, { onSearch, onStart, onReveal }) {
  const input = form.querySelector('input');
  const clearButton = form.querySelector('[data-search-clear]');
  let timer;

  function commit() {
    clearTimeout(timer);
    onSearch(input.value.trim());
  }

  function setValue(value) {
    input.value = value;
    clearButton.hidden = !value;
  }

  input.addEventListener('input', () => {
    clearButton.hidden = !input.value;
    clearTimeout(timer);
    timer = setTimeout(() => {
      commit();
      if (input.value.trim()) onStart();
    }, DEBOUNCE_MS);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    commit();
    onStart();
    input.blur(); // Closes the on-screen keyboard so results are visible.
  });

  clearButton.addEventListener('click', () => {
    setValue('');
    commit();
    input.focus({ preventScroll: true });
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && input.value) {
      event.preventDefault();
      event.stopPropagation();
      setValue('');
      commit();
    }
  });

  document.addEventListener('keydown', (event) => {
    const isTyping = event.target.closest?.('input, textarea, select, [contenteditable]');
    const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
    if (event.key !== '/' || isTyping || hasModifier || document.querySelector('dialog[open]')) return;
    event.preventDefault();
    onReveal();
    input.focus({ preventScroll: true });
  });

  return {
    clear() {
      clearTimeout(timer);
      setValue('');
    },
  };
}
