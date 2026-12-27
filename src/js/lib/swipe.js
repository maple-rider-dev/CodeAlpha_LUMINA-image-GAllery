const SWIPE_DISTANCE = 56;
const TAP_TOLERANCE = 8;

/**
 * Horizontal swipe for touch and pen. The CSS `touch-action: pan-y pinch-zoom`
 * on the element leaves vertical scrolling and zooming to the browser.
 */
export function onSwipe(element, { onMove, onSwipeLeft, onSwipeRight, onCancel }) {
  let start = null;
  let lastDragEnd = -Infinity;

  element.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse') return;
    if (!event.isPrimary) {
      // A second finger means pinch-zoom, not a swipe.
      if (start) onCancel();
      start = null;
      return;
    }
    start = { id: event.pointerId, x: event.clientX };
  });
  element.addEventListener('pointermove', (event) => {
    if (event.pointerId === start?.id) onMove(event.clientX - start.x);
  });
  element.addEventListener('pointerup', (event) => {
    if (event.pointerId !== start?.id) return;
    const distance = event.clientX - start.x;
    start = null;
    if (Math.abs(distance) > TAP_TOLERANCE) lastDragEnd = event.timeStamp;
    if (distance <= -SWIPE_DISTANCE) onSwipeLeft();
    else if (distance >= SWIPE_DISTANCE) onSwipeRight();
    else onCancel();
  });
  element.addEventListener('pointercancel', () => {
    if (start) onCancel();
    start = null;
  });

  return {
    /** True for the click some browsers send right after a drag. */
    isDragClick: (event) => event.timeStamp - lastDragEnd < 400,
  };
}
