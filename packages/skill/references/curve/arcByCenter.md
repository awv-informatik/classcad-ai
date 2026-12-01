# curve.arcByCenter

Creates one or more arcs from center, start and end points (in a `curve.shape`). Radius = |startPos − centerPos|; `isClockwise` says which way the arc runs from start to end about `normal`.

## Key Parameters

- `id` (required) — shape ID (not part or EI)
- `centerPos` (required) — `[x, y, z]` circle center
- `startPos` (required) — `[x, y, z]`, at the desired radius
- `endPos` (required) — `[x, y, z]`, **at the same radius as `startPos`**, else error (code=0, level=51, "Created end point differs from the input values" plus the offset distance)
- `normal` (optional, default `[0, 0, 1]`) — normal of the arc plane. The three points must lie in the plane perpendicular to it, so **every arc outside a plane parallel to XY needs its `normal`**. Its length does not matter; its direction defines what clockwise means.
- `isClockwise` (optional, default `true`) — `true` = clockwise from start to end, `false` = counterclockwise, seen from the tip of `normal` (looking against it); accepts `true`/`false` or `1`/`0`

All points `[x, y, z]` — `[x, y]` fails with `"If point is defined as array, it must have exactly 3 real values"`.

## How isClockwise Works

A real direction, the same as `isClockwise` of sketch arcs: **`false` is the right-hand rotation about `normal`** (counterclockwise seen from +Z in the XY plane), `true` the opposite. Whether the arc is the short or the long way follows from the order of the points:

| center 0, r 10, normal +Z | `isClockwise: false` | `isClockwise: true` (default) |
|---|---|---|
| start `(10,0)` → end `(0,10)` | 90° through `(7.07, 7.07)` | 270° through `(-7.07,-7.07)` |
| start `(0,10)` → end `(10,0)` | 270° | 90° |
| start `(10,0)` → end `(0,-10)` | 270° | 90° |
| start `(10,0)` → end `(-10,0)` (semicircle) | passes `(0,10)` | passes `(0,-10)` |

- **The default is clockwise** — a counterclockwise outline needs `isClockwise: false` on every arc.
- Flipping `normal` flips the sense: `normal: [0,0,-1], isClockwise: true` draws what `isClockwise: false` draws with +Z.
- Other planes: XZ with `normal: [0,1,0]` — counterclockwise runs from +Z toward +X (so `(10,0,0)` → `(0,0,10)` with `isClockwise: true` is the 90° arc); YZ with `normal: [1,0,0]` — counterclockwise runs from +Y toward +Z. Any oblique plane works with its normal.
- A plane parallel to XY at another height (all points at z = 5) needs no `normal`.

Chains of lines and `arcByCenter` arcs close exactly into extrusion/revolve profiles when every arc's direction matches the walk along the outline.

**`startPos == endPos` creates a full circle** (valid; alternative to `curve.circle`).

## Return Value

VOID (null), maxLevel 31. No ID — arcs merge into the shape's geometry; no per-arc addressing, updating or deletion.

Batch: pass an array of parameter objects (may mix centers, radii, `isClockwise`); single VOID response.

## Gotchas

- **center == start or center == end is rejected** ("Created end point differs from the input values" — zero radius vs. the other endpoint). Validate centerPos differs from both.

## Common Errors

| Code | Message | Cause |
|------|---------|-------|
| 1001 | `"...wrong id type! Provide only following id types: [\"shape\"]"` | Part/EI ID instead of shape ID |
| 1004 | `"The parameter \"<centerPos\|startPos\|endPos\|id>\" must be provided..."` | Missing parameter |
| 0 | `"Created end point differs from the input values..."` | start/end at different radii, or centerPos == startPos/endPos |
| 0 | `"...must have exactly 3 real values"` | Point not exactly 3 elements |
| | `"The parameters \"startPos\", \"endPos\" and \"centerPos\" must lie in the plane perpendicular to \"normal\" (default {0,0,1}); pass the normal of the arc plane."` | Arc outside an XY-parallel plane without `normal`, or a `normal` that does not fit the points |
| | `"The parameter \"normal\" must not be a zero vector."` | `normal: [0, 0, 0]` |

## Working Example

```js
const partId = (await api.v1.part.create({ name: 'ArcPart' })).result
const eifId = (await api.v1.part.entityInjection({ id: partId })).result
const shapeId = (await api.v1.curve.shape({ id: eifId, name: 'Arcs' })).result

// 90° arc, counterclockwise from (10,0) to (0,10)
await api.v1.curve.arcByCenter({ id: shapeId, centerPos: [0, 0, 0], startPos: [10, 0, 0], endPos: [0, 10, 0], isClockwise: false })

// 270° arc: the same points relative to the center, clockwise (the default)
await api.v1.curve.arcByCenter({ id: shapeId, centerPos: [40, 0, 0], startPos: [55, 0, 0], endPos: [40, 15, 0] })

// Semicircle standing in the XZ plane, over the top (through z = +10)
await api.v1.curve.arcByCenter({ id: shapeId, centerPos: [0, 0, 0], startPos: [10, 0, 0], endPos: [-10, 0, 0], normal: [0, 1, 0] })

// Full circle (startPos == endPos)
await api.v1.curve.arcByCenter({ id: shapeId, centerPos: [50, 50, 0], startPos: [70, 50, 0], endPos: [70, 50, 0] })
```

## Related

`curve.polyline2d` · `curve.shape` · `curve.arcBy3Points` · `curve.arcByCenterRadAngle` · `curve.circle` · `curve.line` · `curve.deleteShape` / `curve.cleanShape`
