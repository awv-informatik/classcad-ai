# assembly.exportDefinition

Writes an assembly as a JSON definition: its part templates, sub-assemblies, instances with their positions, constraints with their names, and user data. `assembly.importDefinition` builds the same assembly again from it — in another drawing, on another server, or as a sub-assembly of a larger one.

## Key Parameters

- `id` — assembly root or an assembly template (default: the root). A part template is refused (`wrong id type … ["assembly"]`).
- `mode` — `'INLINE'` (default): one self-contained JSON, every part as base64 OFB, sub-assemblies inline. `'REFERENCED'`: one file per part template and one JSON per sub-assembly template; the templates point at them with `reference.location`.
- `dir` — with `REFERENCED`: folder on the ClassCAD host to write the files into (created if missing). Without it the file contents come back in the result.
- `baseUrl` — with `REFERENCED`: prefix of the reference locations, for definitions that will be served over HTTP. **Without a trailing slash** — one is added (`https://host/models/` gives `…/models//Plate.scg`). Default: the bare file name, which `importDefinition({ file })` resolves against the folder of the JSON.
- `partFormat` — `'OFB'` (default) or `'SCG'` (see below).

## Return Value

| Mode | `result` |
|---|---|
| `INLINE` | `{ json }` |
| `REFERENCED` without `dir` | `{ json, rootFile: 'Fixture.json', fileNames: ['Plate.ofb', 'Pin.ofb', 'Sub.json', 'Fixture.json'], files: [{ name, type: 'ofb'\|'scg', encoding: 'base64', content }, { name, type: 'json', content: {…} }] }` |
| `REFERENCED` with `dir` | `{ json, rootFile, fileNames }` — the files are in `dir`, the root JSON last |

`json` is the root definition (schema version 1, see `importDefinition.md`): `{ version: 1, ident, nameIfRoot, templates, instances, constraints }`. Instances carry their `transform` as a 4×4 matrix string; constraints address instances by name (`mate1: { path: ['PlateA'], csys: 'Mount' }`).

## Round trip

Fixture with a plate, three pins (one inside a sub-assembly) and a `fastenedOrigin` constraint: export `INLINE` → `common.clear` → `importDefinition({ data: JSON.stringify(json), format: 'JSON' })` gives the same instance tree, the same volume (55068.58) and centre of gravity, the constraint with its name, the user data of an instance and the expressions of the part templates. All ids are new: find things again through `assembly.getMetadata`.

## SCG parts (`partFormat: 'SCG'`)

SCG stores a part as feature tree plus tessellated graphics, **without BRep**: smaller files (bracket 117 kB OFB → 23 kB SCG) and fast loading for viewing. After importing such a definition:

- the assembly is displayed at once, `assembly.getMetadata` lists instances and products, `part.getMetadata` gives `entityCount` and an exact `boundingBox` — but there are **no `massProperties`**, and `calculateMassProperties` / `brep.*` have nothing to work on;
- `common.recalc({})` rebuilds the parts made of native features (box, cylinder, extrusion …); volume and BRep are there afterwards;
- a part with an **import feature** (STEP import) cannot be rebuilt from SCG — its import stays empty after a recalc. Give it its solids back with `part.loadImportedSolids` from the OFB of the same part.

Export both when a model is to be viewed fast and edited later: `partFormat: 'SCG'` for loading, the OFB files as the source for `loadImportedSolids`.

## Working Example

```js
// self-contained copy of the assembly
const def = (await api.v1.assembly.exportDefinition({})).result.json
await api.v1.common.clear({})
const rootId = (await api.v1.assembly.importDefinition({ data: JSON.stringify(def), format: 'JSON' })).result

// one file per template, in a folder
const r = (await api.v1.assembly.exportDefinition({ mode: 'REFERENCED', dir: '/var/models/fixture' })).result
await api.v1.assembly.importDefinition({ file: '/var/models/fixture/' + r.rootFile })
```

## Related

`assembly.importDefinition` (the definition format) · `assembly.getMetadata` · `part.loadImportedSolids` · `assembly.exportNode` (one node as OFB) · `common.save`
