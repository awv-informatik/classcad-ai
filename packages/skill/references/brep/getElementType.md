# brep.getElementType

Says what an element id is: `{ topologyType, geometryType }`. Read-only.

## Key Parameters

- `ids` — vertex, edge or face ids. Always an array.

## Return Value

`result[i]` = `{ topologyType: "FACE"|"EDGE"|"VERTEX", geometryType }` — faces `PLANE`, `CYLINDER`, `CONE`, `SPHERE`, `NURBSSURFACE`; edges `LINE`, `CIRCLE`, `ARC`, `NURBSCURVE`; vertices `POINT`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- `CIRCLE` is a closed circle, `ARC` an open one.
- A torus (fillet around a circular rim) reports `NURBSSURFACE`.
- A feature or part id fails with `Unknown geometry type.`
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const types = (await api.v1.brep.getElementType({ ids: faceIds })).result
const cylinders = faceIds.filter((id, i) => types[i].geometryType === 'CYLINDER')
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
