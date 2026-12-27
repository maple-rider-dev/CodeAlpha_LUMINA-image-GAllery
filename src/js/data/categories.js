/** Categories in display order. "All" and "Saved" are views, not categories. */
export const categories = [
  { id: 'nature', label: 'Nature' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'portraits', label: 'Portraits' },
  { id: 'travel', label: 'Travel' },
  { id: 'wildlife', label: 'Wildlife' },
  { id: 'minimalism', label: 'Minimalism' },
];

const labels = new Map(categories.map(({ id, label }) => [id, label]));

export const categoryLabel = (id) => labels.get(id) ?? id;
