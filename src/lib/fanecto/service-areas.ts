export const MAX_SERVICE_AREAS = 30;
export const MAX_SERVICE_AREA_LENGTH = 120;

export function normalizeServiceArea(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function normalizeServiceAreas(areas: string[]): string[] {
  const seen = new Set<string>();
  const next: string[] = [];
  for (const raw of areas) {
    const name = normalizeServiceArea(raw);
    if (!name || name.length > MAX_SERVICE_AREA_LENGTH) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    next.push(name);
    if (next.length >= MAX_SERVICE_AREAS) break;
  }
  return next;
}

export function addServiceArea(areas: string[], raw: string): { areas: string[]; error?: string } {
  const name = normalizeServiceArea(raw);
  if (!name) return { areas, error: "Enter a service area." };
  if (name.length > MAX_SERVICE_AREA_LENGTH) {
    return { areas, error: "Service areas must be 120 characters or fewer." };
  }
  if (areas.some((area) => area.toLowerCase() === name.toLowerCase())) {
    return { areas, error: "That area is already listed." };
  }
  if (areas.length >= MAX_SERVICE_AREAS) {
    return { areas, error: "You can list up to 30 service areas." };
  }
  return { areas: [...areas, name] };
}
