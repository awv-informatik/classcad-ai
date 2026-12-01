# brep.getLoopsOfFace

Boundary of faces split into the outer loop and the holes. Read-only.

## Key Parameters

- `ids` — face ids. Always an array.
- `getInfo` — `true` returns info objects instead of ids (default `false`)

## Return Value

`result[i]` = `{ outerLoop: id[], innerLoops: id[][] }` — edge ids; with `getInfo: true` edge info objects in the same shape. Points are `{ x, y, z }` objects. One entry per input id, in input order.

## Gotchas

- `innerLoops` is `[]` for a face without holes; one array per hole otherwise (a round hole: one circle edge).
- `outerLoop` is what a face reference of `part.fillet` / `part.chamfer` stands for.
- A non-face id returns `{ innerLoops: [] }` without `outerLoop` and without an error.
- Ids change when the body is rebuilt (a later feature, `common.recalc`) — query again, never cache.

## Working Example

```js
const { outerLoop, innerLoops } = (await api.v1.brep.getLoopsOfFace({ ids: [topFaceId] })).result[0]
await api.v1.part.chamfer({ id: partId, references: innerLoops.flat(), distance1: 1 }) // break all hole rims
```

## Related

- `brep/generic.md` — the id rules, info objects, types and topology facts of the whole domain
