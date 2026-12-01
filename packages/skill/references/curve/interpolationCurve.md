# curve.interpolationCurve

Creates a spline passing **through** every given point in a `curve.shape` (unlike `bezierCurve`, which only approximates its control points).

## Key Parameters

- `id` — shape ID (not part or EIF ID)
- `points` — `Array<[x, y, z]>`, each exactly 3 elements, **at least 2**, no consecutive duplicates. Need not be coplanar (3D supported). The first point may be repeated as the last (a closed loop).
- `degree` — integer 1 … 17, smaller than the number of points. **Pass `degree: 3` whenever there are more than 4 points.**

Without `degree` the curve is **one polynomial through all points** for up to 18 points (degree = points − 1: 3 points quadratic, 4 cubic, 8 points degree 7, 18 points degree 17) and a cubic spline for 19 points or more. A single high-degree polynomial overshoots between the points: through 8 points of a sine arch the area under the curve is 1.6 % off (0.05 % with `degree: 3`), and 18 points give a curve so wild that no profile can be built from it — while 19 points are fine again. `degree: 3` is the smooth curve a CAD user expects from "a spline through these points".

`degree: 1` connects the points with straight segments. 2 points give a line.

## Return Value

`null` (VOID), maxLevel 31. No ID — merges into the shape; no per-curve addressing, update or deletion. Batch: pass an array of parameter objects; single VOID response.

## Gotchas

- **Fewer than 2 points (`[]` or one point) is rejected**: code 1014, `"The parameter \"points\" must contain at least 2 points."`
- **Consecutive duplicate points are rejected** (adjacent pair with exactly equal x, y, z): code 1014, `"The parameter \"points\" must not contain consecutive duplicate points."` Stricter than `bezierCurve`, which tolerates duplicates (no chord-length parameterization).

## Interpolation vs Bezier

With the same points, `interpolationCurve` is **larger/more extreme** — it must hit every point, whereas Bezier pulls less aggressively toward interior control points. Use interpolation to hit exact positions; Bezier for smooth control with points as "magnets".

## Common Errors

| Code | Message | Cause |
|------|---------|-------|
| 1004 | `"The parameter \"points\" must be provided..."` | Missing `points` |
| 1001 | `"...wrong id type! Provide only following id types: [\"shape\"]"` | Part/EI ID instead of shape ID |
| 0 | `"If point is defined as array, it must have exactly 3 real values"` | 2D point `[x,y]` |
| 1014 | `"The parameter \"points\" must contain at least 2 points."` | `[]` or 1 entry |
| 1014 | `"The parameter \"points\" must not contain consecutive duplicate points."` | Adjacent identical points |
| | `"The parameter \"degree\" must be an integer from 1 to 17, which is smaller than the number of points."` | `degree` 0, fractional, above 17, or ≥ number of points |

## Working Example

```js
const partId = (await api.v1.part.create({ name: 'InterpPart' })).result
const eifId = (await api.v1.part.entityInjection({ id: partId })).result
const shapeId = (await api.v1.curve.shape({ id: eifId, name: 'Curves' })).result

// Cubic interpolation through 4 points
await api.v1.curve.interpolationCurve({ id: shapeId, points: [[0, 0, 0], [10, 30, 0], [30, 30, 0], [40, 0, 0]] })

// More points: always with degree 3
const arch = Array.from({ length: 12 }, (_, i) => [i * 4, 15 * Math.sin((Math.PI * i) / 11), 0])
await api.v1.curve.interpolationCurve({ id: shapeId, points: arch, degree: 3 })

// Batch
await api.v1.curve.interpolationCurve([
  { id: shapeId, points: [[50, 0, 0], [55, 15, 0], [60, 0, 0]] },
  { id: shapeId, points: [[70, 0, 0], [75, 15, 0], [80, 0, 0]] },
])
```

## Related

`curve.bezierCurve` · `curve.line` · `curve.shape`
