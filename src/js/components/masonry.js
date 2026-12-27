/**
 * Masonry layout on top of CSS Grid.
 *
 * CSS sets the columns and very short rows. Each card is then placed in the
 * shortest column and spans as many rows as its photo needs. DOM order never
 * changes, so keyboard and screen reader order stay predictable.
 */
export function layoutMasonry(grid, cards) {
  const styles = getComputedStyle(grid);
  const columns = styles.gridTemplateColumns.split(' ');
  const columnWidth = parseFloat(columns[0]);
  const rowHeight = parseFloat(styles.gridAutoRows);
  const captionHeight = parseFloat(styles.getPropertyValue('--caption-height'));
  if (!columnWidth || !rowHeight) return;

  const columnEnds = columns.map(() => 0);
  for (const { element, photo } of cards) {
    const photoHeight = (columnWidth * photo.height) / photo.width;
    const span = Math.ceil((photoHeight + captionHeight) / rowHeight);
    const shortest = columnEnds.indexOf(Math.min(...columnEnds));
    element.style.gridColumn = String(shortest + 1);
    element.style.gridRow = `${columnEnds[shortest] + 1} / span ${span}`;
    columnEnds[shortest] += span;
  }
}
