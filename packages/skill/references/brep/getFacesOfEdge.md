# brep.getFacesOfEdge

The faces that meet at an edge. Read-only.

## Key Parameters

- `ids` — edge ids. Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)

## Return Value

`result[i]` = face ids at edge `ids[i]`; with `getInfo: true` `{ id, position, normal, edgePoints }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- 2 faces for a normal edge, **1 for a seam** (the straight edge on a cylinder, the arc on a sphere).
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const [a, b] = (await api.v1.brep.getFacesOfEdge({ ids: [edgeId], getInfo: true })).result[0]
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
