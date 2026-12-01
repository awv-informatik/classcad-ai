# brep.getEdgesOfFace

Boundary edges of faces, outer and inner loops together. Read-only.

## Key Parameters

- `ids` — face ids. Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)

## Return Value

`result[i]` = edge ids of face `ids[i]`; with `getInfo: true` `{ id, start, end, mid, startId, endId, center?, radius?, normal? }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- For the outline without the holes use `getLoopsOfFace`.
- An edge or vertex id returns `[[]]` without an error.
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const rim = (await api.v1.brep.getEdgesOfFace({ ids: [faceId] })).result[0]
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
