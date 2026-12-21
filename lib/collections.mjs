export function collectionQuery(from, through) {
  const valid = (day) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("Choose a valid date range.");
    const date = new Date(day + "T00:00:00.000Z");
    if (Number.isNaN(+date) || date.toISOString().slice(0, 10) !== day) throw new Error("Choose a valid date range.");
    return +date;
  };
  const start = valid(from);
  const stop = valid(through) + 86400000;
  if (stop <= start || stop - start > 31 * 86400000) throw new Error("Choose an ordered date range of up to 31 days.");
  return new URLSearchParams({from: new Date(start).toISOString(), to: new Date(stop).toISOString()});
}
