# sketch.spline

Creates a NURBS curve from **control points, knots** and optional weights in a sketch. For data that already is a B-spline (an imported curve, a computed profile). To draw a curve through given positions use `sketch.interpolationSpline`; for a simple control polygon `sketch.bezier`.

## Prerequisites

A sketch created **with `planeId`** (`sketch.create`).

## Key Parameters

- `id` — sketch ID
- `points` — control points `[[x, y, z], …]`. The curve starts at the first and ends at the last one only with clamped knots (below); the inner points pull it, it does not pass through them.
- `knots` — **required**, non-decreasing, exactly `points.length + degree + 1` values. Clamped (first and last value repeated `degree + 1` times) is the normal case: 4 points, degree 3 → `[0,0,0,0,1,1,1,1]`; 5 points → `[0,0,0,0,0.5,1,1,1,1]`.
- `degree` — default `3`. Pass `degree: 2` explicitly for a quadratic (3 points → 6 knots); the degree is not derived from the number of points.
- `weights` — one per control point (default all 1); a larger weight pulls the curve toward its point.
- `isConstruction`, `genFixation`, `genIncidence`, `genTangency` — as for `sketch.interpolationSpline`

## Return Value

The curve id (class `CC_Spline`), or an array for the array form. The control points are its `children` in `api.tree()`.

## Gotchas

- **A refused spline does not raise an error.** A wrong knot or weight count answers `result: null` at maxLevel **41** — a warning, so script hosts do not throw: `Knots array length must be equal to points array length + degree + 1.` / `Weights array length must be equal to points array length.` Check that the result is an id. Only a missing `knots` is an error (51).
- 4 control points with knots `[0,0,0,0,1,1,1,1]` are exactly the cubic Bézier of those points (control points (0,0), (10,20), (30,20), (40,0) over a base line: area 420).
- Change it with `updateGeometry({ splines: [{ id, points, knots? }] })`; with a different number of points pass matching `knots`. A control point **cannot** be moved through `updateGeometry({ points: […] })` — that call is ignored for spline control points.
- **The solid does not follow a sketch edit by itself.** After `sketch.updateGeometry` an extrusion built on the curve keeps its old shape until `common.recalc({})`.
- `sketch.getPoints`, `sketch.getPositions` and `sketch.getObjectInfo` do not know these curves (`null` / `Wrong object type.`), `sketch.getGeometry` does not list them, and **`sketch.getTopologyInfo` fails on a sketch that contains one**. Read the curve from `api.tree()` instead: node members `controlPoints`, `knots`, `degree`, `weights`, and `children` = the ids of its points (`sketch.getPositions` works on those). In `sketch.getObjectsLists` the curve appears only under `solidGeometry` / `constructionGeometry`.

## Working Example

```js
const sk = (await api.v1.sketch.create({ id: partId, planeId: topPlaneId })).result
const hump = (await api.v1.sketch.spline({
  id: sk,
  degree: 3,
  points: [[0, 0, 0], [10, 20, 0], [30, 20, 0], [40, 0, 0]],
  knots: [0, 0, 0, 0, 1, 1, 1, 1],
})).result
if (!hump) throw new Error('spline refused — check knots: points + degree + 1')
const base = (await api.v1.sketch.line({ id: sk, startPos: [40, 0, 0], endPos: [0, 0, 0] })).result
const region = (await api.v1.sketch.sketchRegion({ id: sk, geomIds: [hump, base] })).result
await api.v1.part.extrusion({ id: partId, references: [region], limit2: 10 })
```

## Related

`sketch.interpolationSpline` (through fit points) · `sketch.bezier` · `sketch.geometry` (`splines`) · `sketch.updateGeometry` · `sketch.constraint` (`TANGENT`, `EQUAL_CURVATURE`)
