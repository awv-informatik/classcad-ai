# brep.getVerticesOfFace

Corner vertices of faces. Read-only.

## Key Parameters

- `ids` — face ids. Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)

## Return Value

`result[i]` = vertex ids of face `ids[i]`; with `getInfo: true` `{ id, position }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- A face pierced by a hole also lists the vertex of the hole circle (plate top with one hole: 5).
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const corners = (await api.v1.brep.getVerticesOfFace({ ids: [faceId], getInfo: true })).result[0]
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
