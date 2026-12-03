export function parseTechs(input) {
  return input
    .split(',')
    .map((tech) => tech.trim())
    .filter(Boolean);
}

export function upsertItem(config, listKey, editingId, fields, newId) {
  const current = Array.isArray(config[listKey]) ? config[listKey] : [];
  if (editingId !== null) {
    return {
      ...config,
      [listKey]: current.map((item) => (item.id === editingId ? { ...item, ...fields } : item))
    };
  }
  return { ...config, [listKey]: [...current, { id: newId, ...fields }] };
}

export function removeItem(config, listKey, id) {
  return { ...config, [listKey]: (config[listKey] || []).filter((item) => item.id !== id) };
}
