// Invented points shown until an eBird API key is set. These are not real sightings.
const SAMPLES = {
  US: {
    annhum: [[-122.4, 37.8], [-118.2, 34.1], [-117.1, 32.8], [-122.7, 45.5], [-122.3, 47.6], [-112.0, 33.5]],
    rthhum: [[-81.4, 28.5], [-80.3, 25.8], [-90.1, 30.0], [-95.4, 29.8], [-79.9, 32.8]],
    allhum: [[-118.3, 33.9], [-117.9, 33.7], [-119.7, 34.4]],
    coshum: [[-116.5, 33.8], [-112.1, 33.4], [-114.6, 32.7]],
    rufhum: [[-90.2, 29.9], [-88.0, 30.6], [-97.4, 27.8], [-84.4, 33.7]],
    bkchum: [[-95.3, 29.7], [-90.0, 30.1]],
    bubhum: [[-97.5, 26.0], [-97.3, 27.7]],
    brbhum: [[-110.9, 32.2], [-110.8, 31.6]],
    vichum: [[-110.9, 31.5]],
    maghum1: [[-109.3, 31.9]],
  },
  CA: { annhum: [[-123.1, 49.2], [-123.4, 48.5], [-124.0, 49.2]], rufhum: [[-123.2, 49.1]] },
};
const FALLBACK = { rtlhum: 40, gnbman: 15, cinhum1: 10 };
const CENTERS = { MX: [-99.5, 19.5], BZ: [-88.7, 17.2], CR: [-84.1, 9.9], SV: [-89.0, 13.7], GT: [-90.7, 14.8], HN: [-86.9, 14.6], NI: [-85.6, 12.7], PA: [-80.0, 8.6], CO: [-74.5, 5.0], EC: [-78.6, -0.3] };

function scatter([lng, lat], n, spread) {
  return Array.from({ length: n }, () => {
    const when = new Date(Date.now() - Math.random() ** 1.5 * 30 * 864e5);
    const jitter = () => (Math.random() + Math.random() - 1) * spread;
    return {
      lat: lat + jitter(), lng: lng + jitter(), place: "Sample location",
      date: `${when.toLocaleDateString("en-CA")} 09:30`, count: 1 + Math.floor(Math.random() * 4), checklist: null,
    };
  });
}

export function sampleSightings(country) {
  const out = new Map();
  if (SAMPLES[country]) {
    for (const [code, spots] of Object.entries(SAMPLES[country])) {
      out.set(code, spots.flatMap((spot) => scatter(spot, Math.ceil(90 / spots.length), 1)));
    }
  } else if (CENTERS[country]) {
    for (const [code, n] of Object.entries(FALLBACK)) out.set(code, scatter(CENTERS[country], n, 0.8));
  }
  return out;
}
