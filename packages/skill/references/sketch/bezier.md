# sketch.bezier

Creates a Bézier curve from its control points in a sketch: it starts at the first point, ends at the last, and leaves both along the control polygon. The simplest free-form curve — no knots.

## Prerequisites

A sketch created **with `planeId`** (`sketch.create`).

## Key Parameters

- `id` — sketch ID
- `points` — control points `[[x, y, z], …]`; the degree is `points.length − 1` (3 points quadratic, 4 cubic). Keep to 4–6 points: every point moves the whole curve.
- `isConstruction`, `genFixation`, `genIncidence`, `genTangency` — as for `sketch.interpolationSpline`

## Return Value

The curve id (class `CC_Bezier`), or an array for the array form. The control points are its `children` in `api.tree()`.

## Gotchas

- The start direction is first → second control point, the end direction second-last → last: place those two points to leave a neighbouring line or arc tangentially, or add `TANGENT [bezier, neighbour]`.
- Control points (0,0), (10,20), (30,20), (40,0) over a base line enclose 420 mm² — the curve stays well inside its control polygon (apex at y = 15, not 20).
- 2 points give a straight segment. The reference names a limit of 12 control points; more are accepted.
- Change it with `updateGeometry({ beziers: [{ id, points }] })`.
- **The solid does not follow a sketch edit by itself.** After `sketch.updateGeometry` an extrusion built on the curve keeps its old shape until `common.recalc({})`.
- `sketch.getPoints`, `sketch.getPositions` and `sketch.getObjectInfo` do not know these curves (`null` / `Wrong object type.`), `sketch.getGeometry` does not list them, and **`sketch.getTopologyInfo` fails on a sketch that contains one**. Read the curve from `api.tree()` instead: node members `controlPoints`, `knots`, `degree`, `weights`, and `children` = the ids of its points (`sketch.getPositions` works on those). In `sketch.getObjectsLists` the curve appears only under `solidGeometry` / `constructionGeometry`.

## Working Example

```js
const sk = (await api.v1.sketch.create({ id: partId, planeId: topPlaneId })).result
const curve = (await api.v1.sketch.bezier({ id: sk, points: [[0, 0, 0], [10, 20, 0], [30, 20, 0], [40, 0, 0]] })).result
await api.v1.sketch.line({ id: sk, startPos: [40, 0, 0], endPos: [0, 0, 0] })
await api.v1.part.extrusion({ id: partId, references: [sk], limit2: 10 }) // the whole sketch as profile
```

## Related

`sketch.interpolationSpline` · `sketch.spline` · `sketch.geometry` (`beziers`) · `sketch.updateGeometry` · `curve.bezierCurve`
