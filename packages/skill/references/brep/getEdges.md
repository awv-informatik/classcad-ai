# brep.getEdges

Edges of one or more bodies. Read-only.

## Key Parameters

- `ids` — feature ids or `CC_Solid` node ids (not a part id). Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)

## Return Value

`result[i]` = edge ids of `ids[i]`; with `getInfo: true` `{ id, start, end, mid, startId, endId, center?, radius?, normal? }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- `center`, `radius`, `normal` exist on arcs and circles only — `e.radius` is the straight/round test.
- A cylinder has a straight **seam** edge besides its two circles; it is the edge with one face in `getFacesOfEdge`.
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const edges = (await api.v1.brep.getEdges({ ids: [featureId], getInfo: true })).result[0]
const rims = edges.filter((e) => e.radius && e.startId === e.endId) // closed circles
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
