# brep.getFaces

Faces of one or more bodies. Read-only.

## Key Parameters

- `ids` — feature ids or `CC_Solid` node ids (not a part id). Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)

## Return Value

`result[i]` = face ids of `ids[i]`; with `getInfo: true` `{ id, position, normal, edgePoints }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- A feature id answers with the body as that feature left it — query the **latest** feature (a box feature still reports 6 faces after a fillet).
- `normal` is the outward normal on planar faces only; on curved faces it is not taken at `position`.
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const faces = (await api.v1.brep.getFaces({ ids: [featureId], getInfo: true })).result[0]
const top = faces.find((f) => f.normal.z > 0.99)
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
