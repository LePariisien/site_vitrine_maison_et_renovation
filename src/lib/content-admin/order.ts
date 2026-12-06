export type MoveDirection = 'up' | 'down';

// Renvoie la nouvelle séquence d'ids, ou null si le déplacement est impossible
// (id inconnu, déjà en première/dernière position).
export function moveId(
  ids: string[],
  id: string,
  direction: MoveDirection,
): string[] | null {
  const index = ids.indexOf(id);
  const target = direction === 'up' ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= ids.length) return null;

  const next = [...ids];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved as string);
  return next;
}
