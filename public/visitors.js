// Birds outside their usual area or season. One lost hummingbird can be reported from many spots by many people,
// so nearby reports of the same species become one sighting, placed where it was seen last.
import { kilometers } from "./places.js";

const SAME_BIRD_KM = 25;

export function gather(sightings) {
  if (!sightings.some((s) => s.unusual)) return sightings;
  const visitors = [];
  for (const s of sightings.filter((s) => s.unusual).sort((a, b) => (a.date < b.date ? 1 : -1))) {
    const same = visitors.find((v) => kilometers(v, s) <= SAME_BIRD_KM);
    if (same) same.spots.push(s); else visitors.push({ ...s, spots: [s] });
  }
  return sightings.filter((s) => !s.unusual).concat(visitors);
}

export const UNUSUAL = "Unusual here or at this time";