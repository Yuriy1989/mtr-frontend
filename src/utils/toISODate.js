const toISODate = (v) => {
  if (!v) return null;
  const d = new Date(v); // '1/28/25' -> корректно парсится в большинстве окружений
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10); // '2025-01-28'
};

export default toISODate;