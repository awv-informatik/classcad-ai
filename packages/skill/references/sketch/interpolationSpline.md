# sketch.interpolationSpline

Creates a smooth curve **through** the given fit points in a sketch — the spline to use when the curve has to pass exact positions (an airfoil, a cam, a handle outline). One or several per call.

## Prerequisites

A sketch created **with `planeId`** (`sketch.create`).

## Key Parameters

- `id` — sketch ID
- `points` — fit points `[[x, y, z], …]`, **2 to 20**. The curve passes through every one, in order.
- `isConstruction` — default `false`
- `genFixation` (fix a point created at the origin, default `true`), `genIncidence` (COINCIDENT to an existing point at the same position, default `true`), `genTangency` (default `false`)

An array of parameter objects creates several curves in one call.

## Return Value

The curve id (class `CC_InterpolationSpline`), or an array of ids for the array form. The fit points are its `children` in `api.tree()`, in order.

## Gotchas

- **Never pass more than 20 fit points.** The call then answers maxLevel 51 (`The specified number of points for interpolation is out of range.`) **and still creates the object**, and from then on every call in that sketch fails with the same error. `sketch.deleteObject({ ids: [thatId] })` repairs the sketch. For longer curves chain several splines (the shared end point gets COINCIDENT by itself; add `TANGENT [spline1, spline2]`), or build the curve with `curve.interpolationCurve` (`degree: 3`).
- The curve is a single cubic through all points. Points that force sharp turns make it swing wide between them and it can cross a closing line: `part.extrusion` then refuses the profile (`Curves used for Extrusion … self intersect`). Evenly spaced points on the intended shape behave (5 points on a sine arch: area 0.2 % off the true arch).
- **Constraints move free fit points.** `TANGENT [spline, line]` on a spline through (0,0), (10,12), (25,15), (40,5) turned the start direction onto the line by moving the second fit point to (11.75, 5.17). Put `FIXATION` on every fit point that has to stay (`geomIds: [fitPointId]`, the ids are the curve's `children`) before adding tangency or curvature constraints.
- Fit points take dimensions like any sketch point: `HORIZONTAL_DISTANCE` 60 on `[firstFitPoint, lastFitPoint]` (first one fixed) moved the last fit point from x = 40 to x = 60, and the curve with it.
- Move a fit point with `updateGeometry({ points: [{ id: fitPointId, pos }] })` or all of them with `updateGeometry({ interpolationSplines: [{ id, points }] })` — the list may also get longer or shorter.
- **The solid does not follow a sketch edit by itself.** After `sketch.updateGeometry` an extrusion built on the curve keeps its old shape until `common.recalc({})`.
- `sketch.getPoints`, `sketch.getPositions` and `sketch.getObjectInfo` do not know these curves (`null` / `Wrong object type.`), `sketch.getGeometry` does not list them, and **`sketch.getTopologyInfo` fails on a sketch that contains one**. Read the curve from `api.tree()` instead: node members `controlPoints`, `knots`, `degree`, `weights`, `fitPoints`, and `children` = the ids of its points (`sketch.getPositions` works on those). In `sketch.getObjectsLists` the curve appears only under `solidGeometry` / `constructionGeometry`.

## Working Example

```js
const sk = (await api.v1.sketch.create({ id: partId, planeId: topPlaneId })).result
// arch over a 40 mm base line
const arch = (await api.v1.sketch.interpolationSpline({
  id: sk,
  points: [[0, 0, 0], [10, 10.6, 0], [20, 15, 0], [30, 10.6, 0], [40, 0, 0]],
})).result
const base = (await api.v1.sketch.line({ id: sk, startPos: [40, 0, 0], endPos: [0, 0, 0] })).result
const region = (await api.v1.sketch.sketchRegion({ id: sk, geomIds: [arch, base] })).result
await api.v1.part.extrusion({ id: partId, references: [region], limit2: 10 }) // profile area 382.8
```

## Related

`sketch.spline` (control points and knots) · `sketch.bezier` · `sketch.geometry` (`interpolationSplines`) · `sketch.updateGeometry` · `sketch.constraint` (`TANGENT`, `EQUAL_CURVATURE`) · `curve.interpolationCurve`
