# brep.getTangentContinuation

For each edge, the chain of edges that continue it smoothly (G1), the edge itself included. Read-only.

## Key Parameters

- `ids` — edge ids — **an array, also for one edge** (`ids: 42` is refused: `The parameter "ids" has the wrong type!`). Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)
- `angleTolerance` — largest angle in radians between two tangents that still counts as smooth (default: a small epsilon)

## Return Value

`result[i]` = the chain of `ids[i]`, **ordered end to end** along the chain; with `getInfo: true` `{ id, start, end, mid, startId, endId, center?, radius?, normal? }`. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- An edge without smooth neighbours returns `[[id]]`.
- Every edge of a chain returns the same chain (the order may be reversed).
- `angleTolerance` (radians) — leave it out for truly tangent edges. `0` returns the edge alone; a value near π/2 or above also returns the edge alone on a box-like body, because several edges then count as tangent at a vertex and the walk stops there. Useful range: about 0.001 … 0.5.
- A face id fails: `FindSmoothEdgeContinuation expected edge ID as argument`.
- `part.fillet` / `part.chamfer` follow these chains themselves (`tangentPropagation`, on by default): pass one edge of the chain, not the whole chain.
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const chain = (await api.v1.brep.getTangentContinuation({ ids: [edgeId] })).result[0]
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
