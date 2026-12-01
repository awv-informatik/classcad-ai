# brep.getEdgesOfVertex

The edges that start or end at a vertex. Read-only.

## Key Parameters

- `ids` — vertex ids. Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)

## Return Value

`result[i]` = edge ids at vertex `ids[i]`; with `getInfo: true` `{ id, start, end, mid, startId, endId, center?, radius?, normal? }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- 3 at a box corner, 2 at the vertex of a hole circle (the circle and the seam).
- A face id is not refused: it returns that face's edges.
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const cornerEdges = (await api.v1.brep.getEdgesOfVertex({ ids: [vertexId] })).result[0]
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
