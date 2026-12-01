# part.fillet

Creates a constant-radius fillet (rounded edge) feature on brep edges of a part. Internally `CC_ConstantRadiusFillet`.

## Key Parameters

- `id` — **part ID** (not feature ID)
- `references` — array of brep **edge or face IDs** (from `brep.*`, `part.getGeometryIds`). A face stands for all edges of its **outer loop** (the rim of the face, not the rims of holes in it); faces and edges can be mixed. One feature covers all edges; corners where filleted edges meet get smooth spherical blending automatically.
- `tangentPropagation` — default `true`: every referenced edge stands for its whole tangent-continuous chain, found anew on each recompute. Pass **one edge of a rounded outline** and the blend runs around all of it, and keeps doing so when an earlier fillet changes the chain. `false` blends exactly the referenced edges.
- `name` — default=`"Fillet"`
- `radius` — default=2. Accepts numbers, `@expr.NAME`, and inline math like `'5/2'` or `'10+5'`.

## Faces and tangent chains

```js
// Round the whole rim of the top face: one face id instead of four edge ids
const faces = (await api.v1.brep.getFaces({ ids: [featureId], getInfo: true })).result[0]
const top = faces.find((f) => f.normal.z > 0.99)
await api.v1.part.fillet({ id: partId, references: [top.id], radius: 5 })
```

- Box 80×60×40, r 5 with `[topFaceId]` and with its four top edge ids: the same volume (190545.723). On a block with a through hole the top face blends only the four outer edges; the hole rim needs its edge id (`brep.getLoopsOfFace` → `innerLoops`).
- Tangent chain (block with two vertical edges rounded r 10, then the top): one edge with the default propagation = all five chain edges listed explicitly (189917.551, r 3); the same one edge with `tangentPropagation: false` blends only that straight piece (190154.847).
- The chain is found again on every recompute: enlarging the corner fillets from r 10 to r 20 afterwards leaves the propagated top blend complete.
- `part.updateFillet({ id, tangentPropagation: false })` (inside `openFeature` / `closeFeature`) switches the extension off for an existing feature, `true` on again; the body changes on close.

## Return Value

Fillet **feature ID** (numeric) — used for `updateFillet` and `openFeature`/`closeFeature`.

## Gotchas

- **Recalc optional.** Fillet works with pre-recalc edge IDs; edge IDs differ between pre-recalc (e.g. 75) and post-recalc (e.g. 135) states.
- **Oversized radius → degenerate feature.** Non-null result but `maxLevel=51`, `"Fillet could not be applied to all edges."`; feature stays in the tree with broken geometry. Always check `maxLevel >= 51`.
- **Empty `references: []`** returns a non-null feature ID with `maxLevel=51` — feature in tree, no geometry.
- **Edge IDs change after the fillet** — `recalc()` + `getGeometryIds` again for subsequent features.
- **Default radius=2 is barely visible** on 50–100mm parts; use 5–15.
- **Bounding box unchanged** — fillet only removes material.

## Common Errors

| Error | Code | Cause / Fix |
|---|---|---|
| `"An element of parameter 'references' has an invalid id!"` | 1006 | Edge ID doesn't exist — re-query after topology changes |
| `"Fillet could not be applied to all edges."` | 0 | Radius too large — reduce or pick other edges |
| `"Could not convert api params."` | 1000 | Invalid `radius` (e.g. unresolvable expression) |
| `"There is no entity for X (CC_ConstantRadiusFillet)."` | 1111 | Empty or invalid references |

## updateFillet

`openFeature` → `updateFillet` → `closeFeature`, with the **fillet feature ID**. Updatable:
- `radius` — number, `@expr.NAME`, or inline math; bindings can be added post-creation and reverted to numbers
- `references` — post-recalc edge IDs from current geometry
- `name` — geometry unchanged; radius + name can change in the same call

Gotchas:
- **Without `openFeature`:** result=null, maxLevel=51, code 1200 "The provided feature is not allowed to update. It's not active and open." (plus cascade code 1004).
- **Oversized update** gives the same `maxLevel=51` / "Fillet could not be applied to all edges." — check maxLevel.
- **Rescue:** open a failed fillet and update to a valid radius → maxLevel back to 31; no delete/recreate needed.
- Repeated open→update→close cycles are fine.

## Working Example

```js
const partId = (await api.v1.part.create({ name: 'FilletDemo' })).result
await api.v1.part.box({ id: partId, length: 80, width: 60, height: 40 })
await api.v1.common.recalc({})

const edgeIds = (await api.v1.part.getGeometryIds({
  id: partId,
  lines: [{ pos: [40, 0, 40] }, { pos: [80, 30, 40] }], // top-front, top-right edge midpoints
})).result.lines

const filletId = (await api.v1.part.fillet({ id: partId, name: 'TopFillet', references: edgeIds, radius: 10 })).result

// Update: bind radius to an expression
await api.v1.part.expression({ id: partId, toCreate: [{ name: 'filletR', value: 15 }] })
await api.v1.part.openFeature({ id: filletId })
await api.v1.part.updateFillet({ id: filletId, radius: '@expr.filletR' })
await api.v1.part.closeFeature({ id: filletId })

// Second fillet: re-query edge IDs after topology change
await api.v1.common.recalc({})
const newEdges = (await api.v1.part.getGeometryIds({ id: partId, lines: [{ pos: [40, 0, 0] }] })).result.lines
await api.v1.part.fillet({ id: partId, name: 'BottomFillet', references: newEdges, radius: 8 })
```

## Related

`part.chamfer` / `part.updateChamfer` · `part.getGeometryIds` · `part.openFeature` / `part.closeFeature`
