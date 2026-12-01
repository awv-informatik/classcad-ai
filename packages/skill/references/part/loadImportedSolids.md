# part.loadImportedSolids

Gives a part that was loaded from SCG (tree and graphics, no BRep) the solids of its **import features** back, from the OFB of the same part. Native features are rebuilt by the kernel on a recalc; an imported body (STEP) has no recipe, so its geometry has to come from the source — this call fetches it without replacing the part: instances, constraints, user data and ids stay.

## Prerequisites

A part or part template loaded from SCG (`assembly.importDefinition` of an export with `partFormat: 'SCG'`, `assembly.loadProduct` / `common.load` with `format: 'SCG'`), and the OFB of that same part (the `REFERENCED` export with the default `partFormat` writes `<Part>.ofb`).

## Key Parameters

- `id` — the part
- Source, one of: `file` (path on the ClassCAD host), `url`, `data` (+ `encoding: 'base64'`, `compression: 'deflate'` as saved), `streamKey`
- `format` — `'OFB'` (the only one)
- `rebuild` — default `true`: the features after the import are rebuilt with the kernel right away. `false` only loads the solids; the part has no final body (volume `null`) until it is rebuilt.

## Return Value

`{ replaced: n }` — the number of solids taken from the source. A part without import features returns `{ replaced: 0 }` and is left as it is (rebuild it with `common.recalc`).

## Gotchas

- **Features that reference faces or edges of the imported body do not come back.** A fillet on the imported block (by edge ids or by a face id) fails in the rebuild — maxLevel 51, `FaceReference did not get an entity` / `Fillet could not be applied to all edges.` or an `EdgeReference.SetReferenceInfos` evaluation error — and the part ends as the bare imported body (24000 instead of 23543.83 for a 40×30×20 block with r 4 on its top rim). Features that do not refer to the imported body (a separate cylinder) rebuild correctly. For a part whose features build on its import, load the OFB itself instead of SCG + `loadImportedSolids`.
- The source must be the same part: another part's OFB is refused — `The source does not fit Bracket: it has 0 import features, the part has 1`.
- Without this call `common.recalc` leaves an import feature empty: the volume of the part is then only that of its native features.

## Working Example

```js
// model exported twice: SCG for fast loading, OFB as the source
const ofb = (await api.v1.assembly.exportDefinition({ mode: 'REFERENCED', dir: '/var/models/asm/ofb' })).result
const scg = (await api.v1.assembly.exportDefinition({ mode: 'REFERENCED', dir: '/var/models/asm/scg', partFormat: 'SCG' })).result

await api.v1.common.clear({})
await api.v1.assembly.importDefinition({ file: '/var/models/asm/scg/' + scg.rootFile })          // shown at once
const bracketId = (await api.v1.assembly.getMetadata({})).result.products.find((p) => p.name === 'Bracket').id
const r = await api.v1.part.loadImportedSolids({ id: bracketId, file: '/var/models/asm/ofb/Bracket.ofb' })
// r.result.replaced === 1; check r.maxLevel and the volume before going on
```

## Related

`assembly.exportDefinition` (SCG parts) · `part.importFeature` · `common.load` (format `SCG`) · `common.recalc`
