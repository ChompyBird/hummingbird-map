SELECT species, ROUND(decimalLatitude * 4) / 4 AS lat, ROUND(decimalLongitude * 4) / 4 AS lng, "year", "month", "day", COUNT(*) AS n
FROM occurrence
WHERE datasetKey = '4fa7b334-ce0d-4e88-aaae-2e0c138d049e'
AND (species = 'Archilochus colubris' OR species = 'Archilochus alexandri' OR species = 'Selasphorus platycercus' OR species = 'Selasphorus rufus')
AND (countryCode = 'US' OR countryCode = 'CA')
AND "year" >= 2015 AND "year" <= 2025 AND "month" <= 6 AND "day" IS NOT NULL
AND occurrenceStatus <> 'NOT_DETECTED' AND occurrenceStatus <> 'ABSENT'
AND decimalLatitude >= 24 AND decimalLongitude IS NOT NULL
GROUP BY species, ROUND(decimalLatitude * 4) / 4, ROUND(decimalLongitude * 4) / 4, "year", "month", "day"
