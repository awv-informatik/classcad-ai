# brep.getVerticesOfEdge

End vertices of edges. Read-only.

## Key Parameters

- `ids` — edge ids. Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)

## Return Value

`result[i]` = vertex ids of edge `ids[i]`; with `getInfo: true` `{ id, position }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- A closed circle has **one** vertex.
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const ends = (await api.v1.brep.getVerticesOfEdge({ ids: [edgeId], getInfo: true })).result[0]
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
