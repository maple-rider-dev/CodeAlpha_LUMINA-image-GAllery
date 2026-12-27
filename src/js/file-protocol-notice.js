/*
 * Browsers block JavaScript modules on pages opened by double-clicking
 * (file://). This classic script still runs there, so it can explain what to do.
 */
if (window.location.protocol === 'file:') {
  document.querySelector('[data-file-notice]').hidden = false;
}
