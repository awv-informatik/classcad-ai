# brep — topology queries

`api.v1.brep.*` reads the faces, edges and vertices of a solid and how they connect: enumerate a body, walk from a face to its edges and neighbours, follow a tangent chain. Read-only — nothing here changes the model. Use it to pick references for `part.fillet`, `part.chamfer`, `part.workPlane`, `part.workAxis` by geometry instead of by guessed positions.

## The ids

- Element ids are plain numbers, and they are **the same ids** `part.getGeometryIds` and `part.getBrepGeometryByIndex` return: pass them straight to `references`.
- **Enumerators** (`getFaces`, `getEdges`, `getVertices`) take **feature ids** (`part.box`, `part.fillet`, `part.boolean` results …) or `CC_Solid` node ids from `api.tree()`. A **part id is refused**: `Object with id = 4 cannot be resolved to a CAD Entity`.
- A feature id returns the body **as that feature left it**. After `part.fillet`, the box feature still answers with 6 faces and 12 edges; the fillet feature has 7 and 15. **Always query the latest feature** of the body.
- Ids live until the body is rebuilt: a feature that changes the body renumbers the faces and edges it touches, `common.recalc` renumbers **all** of them (old ids then fail with `An element of parameter "ids" has an invalid id!`). Query again after every feature.

## Calling convention

- `ids` is **always an array**, also for one element — `getTangentContinuation({ ids: 42 })` fails with `The parameter "ids" has the wrong type!`. Numeric strings (`["54"]`) work.
- `result` has **one entry per input id, in input order**: `result[i]` is the answer for `ids[i]` (an array of ids; for `getLoopsOfFace` an object; for `getElementType`/`getElementInfo` one object).
- `ids: []` returns `[]`. An unknown id fails the whole call.
- `getInfo: true` returns info objects instead of ids (not on `getElementType` / `getElementInfo`). One call with `getInfo` replaces a lookup plus `part.getGeometryPositions`.
- **The element kind is not checked.** A wrong kind returns an empty or a wrong answer at maxLevel 31: `getEdgesOfFace` with an edge id → `[[]]`; `getEdgesOfVertex` with a face id → that face's edges. Only `getTangentContinuation` refuses a non-edge.

## Info objects (`getInfo: true`, `getElementInfo`)

Points are `{ x, y, z }` objects, not arrays.

| Element | Fields |
|---|---|
| vertex | `id`, `position` |
| edge | `id`, `start`, `end`, `mid`, `startId`, `endId`; arcs and circles add `center`, `radius`, `normal`; NURBS curves add `normal` only |
| face | `id`, `position`, `normal`, `edgePoints` |

- `mid` is the point halfway along the edge — on a full circle the point opposite `start`. A full circle has `start` = `end` and `startId` = `endId`.
- `edgePoints` holds **one point per boundary edge: its midpoint** (4 for a box face, 3 for a cylinder side: seam, bottom circle, top circle). Not the corners.
- **Planar faces:** `position` is the centre of the face, `normal` points out of the solid — reliable for "top face", "face at x = 80".
- **Curved faces:** `position` is a point on the surface, and `normal` is **not** the normal at that point (cylinder d=20 at the origin: `position` (−10,0,15), `normal` (1,0,0); sphere: `position` (−15,0,0), `normal` (0,0,−1)). Do not classify curved faces by `normal`; use `getElementType` and the edges (`center`, `radius`).
- `getElementInfo` on a feature or part id fails with an evaluation error; `getElementType` with `Unknown geometry type.`

## Types (`getElementType`)

`topologyType`: `FACE`, `EDGE`, `VERTEX`. `geometryType`:

| Faces | Edges | Vertices |
|---|---|---|
| `PLANE`, `CYLINDER`, `CONE`, `SPHERE`, `NURBSSURFACE` | `LINE`, `CIRCLE` (closed), `ARC`, `NURBSCURVE` | `POINT` |

A fillet along a straight edge is a `CYLINDER`, the corner patch of three meeting fillets a `SPHERE`; a fillet around a circular rim (a torus) reports `NURBSSURFACE`.

## Topology facts to count on

- Box: 6 faces, 12 edges, 8 vertices. `part.cylinder`: 3 faces, 3 edges (two circles and **one seam line**), 2 vertices. Sphere: 1 face, 1 edge (a half-circle `ARC` seam), 2 vertices.
- A closed circle edge has **one** vertex (`getVerticesOfEdge` → 1 id); a seam edge has **one** face (`getFacesOfEdge` → 1 id). Every other edge of a solid has 2 and 2.
- A through hole in a plate adds 1 `CYLINDER` face with 3 edges, and an **inner loop** to each of the two faces it pierces: `getLoopsOfFace` → `{ outerLoop: [4 edges], innerLoops: [[circle]] }`.

## Recipes

```js
// Top face of the latest feature, and its outer edges → fillet them
const faces = (await api.v1.brep.getFaces({ ids: [featureId], getInfo: true })).result[0]
const top = faces.filter((f) => f.normal.z > 0.99).sort((a, b) => b.position.z - a.position.z)[0]
const loops = (await api.v1.brep.getLoopsOfFace({ ids: [top.id] })).result[0]
await api.v1.part.fillet({ id: partId, references: loops.outerLoop, radius: 3 })

// All vertical edges
const edges = (await api.v1.brep.getEdges({ ids: [featureId], getInfo: true })).result[0]
const vertical = edges.filter((e) => !e.radius && Math.abs(e.start.x - e.end.x) < 1e-6 && Math.abs(e.start.y - e.end.y) < 1e-6)

// All holes of a given diameter: closed circle edges by radius
const types = (await api.v1.brep.getElementType({ ids: edges.map((e) => e.id) })).result
const holes = edges.filter((e, i) => types[i].geometryType === 'CIRCLE' && Math.abs(e.radius - 5) < 1e-6)
```

## Related

- `part/brep-access-pattern.md` — position- and index-based lookup (`getGeometryIds`, `getBrepGeometryByIndex`)
- `DATA.md` — reading geometry from `api.graphic()` (mesh level; ids there are payload-local, these are not)
