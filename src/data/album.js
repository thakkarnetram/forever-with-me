const byDate = (a, b) =>
  (b.date || '').localeCompare(a.date || '') ||
  b.createdAt.localeCompare(a.createdAt);

// Memories as album pages: newest year first, two to a row, undated ones last.
export const albumRows = memories => {
  const rows = [];
  let year;
  for (const memory of [...memories].sort(byDate)) {
    const own = memory.date ? memory.date.slice(0, 4) : '';
    if (own !== year) {
      year = own;
      rows.push({key: `year-${own}`, title: own || 'Some time'});
    }
    const last = rows[rows.length - 1];
    if (last.items?.length === 1) {
      last.items.push(memory);
    } else {
      rows.push({key: memory.id, items: [memory]});
    }
  }
  return rows;
};
