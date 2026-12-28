SELECT CASE WHEN family = 'Trochilidae' THEN species ELSE 'all other birds' END AS bird,
ROUND(decimalLatitude * 2) / 2 AS lat, ROUND(decimalLongitude * 2) / 2 AS lng, "month", "day", COUNT(*) AS n
FROM occurrence
WHERE datasetKey = '4fa7b334-ce0d-4e88-aaae-2e0c138d049e'
AND class = 'Aves'
AND "year" >= 2015 AND "year" <= 2025 AND "month" IS NOT NULL AND "day" IS NOT NULL
AND occurrenceStatus <> 'NOT_DETECTED' AND occurrenceStatus <> 'ABSENT'
AND decimalLatitude >= -57 AND decimalLatitude <= 63 AND decimalLongitude >= -170 AND decimalLongitude <= -30
GROUP BY CASE WHEN family = 'Trochilidae' THEN species ELSE 'all other birds' END,
ROUND(decimalLatitude * 2) / 2, ROUND(decimalLongitude * 2) / 2, "month", "day"