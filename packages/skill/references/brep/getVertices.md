# brep.getVertices

Vertices of one or more bodies. Read-only.

## Key Parameters

- `ids` — feature ids or `CC_Solid` node ids (not a part id). Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)

## Return Value

`result[i]` = vertex ids of `ids[i]`; with `getInfo: true` `{ id, position }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- Round bodies have vertices too: a cylinder 2 (the seam ends), a sphere 2 (the poles).
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const verts = (await api.v1.brep.getVertices({ ids: [featureId], getInfo: true })).result[0]
const zMax = Math.max(...verts.map((v) => v.position.z))
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
