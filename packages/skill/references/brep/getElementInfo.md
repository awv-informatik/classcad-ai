# brep.getElementInfo

Geometry of any mix of vertices, edges and faces in one call. Read-only.

## Key Parameters

- `ids` — vertex, edge or face ids. Always an array.

## Return Value

`result[i]` = the info object of `ids[i]`: vertex `{ id, position }`, edge `{ id, start, end, mid, startId, endId, center?, radius?, normal? }`, face `{ id, position, normal, edgePoints }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- The fields depend on the element kind; test with `"radius" in info`, or ask `getElementType` first.
- A feature or part id fails with an evaluation error.
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const [edge, face] = (await api.v1.brep.getElementInfo({ ids: [edgeId, faceId] })).result
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
