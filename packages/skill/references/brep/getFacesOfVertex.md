# brep.getFacesOfVertex

The faces that meet at a vertex. Read-only.

## Key Parameters

- `ids` — vertex ids. Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)

## Return Value

`result[i]` = face ids at vertex `ids[i]`; with `getInfo: true` `{ id, position, normal, edgePoints }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- 3 at a box corner, 2 at the vertex of a hole circle.
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const cornerFaces = (await api.v1.brep.getFacesOfVertex({ ids: [vertexId] })).result[0]
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
