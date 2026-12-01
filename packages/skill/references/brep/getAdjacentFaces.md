# brep.getAdjacentFaces

The faces that share an edge with a face. Read-only.

## Key Parameters

- `ids` — face ids. Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)

## Return Value

`result[i]` = ids of the neighbours of face `ids[i]`; with `getInfo: true` `{ id, position, normal, edgePoints }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- The face itself is not in the list. A box face has 4 neighbours; the wall of a through hole has 2 (the two faces it pierces).
- An edge or vertex id returns `[[]]` without an error.
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const sides = (await api.v1.brep.getAdjacentFaces({ ids: [topFaceId], getInfo: true })).result[0].filter((f) => Math.abs(f.normal.z) < 1e-6)
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
