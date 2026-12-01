# part.convertToTemplate

Turns a drawing that holds one part into an assembly: a new root assembly is created and the part becomes a part template in it. The way to go on from "I built a part" to "now place it several times / add other parts" without saving and re-loading.

## Key Parameters

- `id` — the standalone root part
- `assemblyName` — name of the new root assembly (default `"AssemblyRoot"`)
- `assemblyIdent`, `partIdent` — optional identifiers for the assembly and for the template

## Return Value

`{ assemblyId, partTemplateId }` — **`partTemplateId` is the old part id**: the part keeps its id, its features, expressions and bodies.

## Gotchas

- **No instance is created.** The assembly is empty (`assembly.getMetadata` → `instances: []`) and the part is no longer shown as a model; place it with `assembly.instance({ ownerId: assemblyId, productId: partTemplateId })`.
- The current product is the assembly afterwards: `part.getCurrentProduct` → `null`, `assembly.getCurrentProduct` → `assemblyId`.
- Works once: a part that already is a template is refused — `Only a standalone root part can be converted to an assembly.`
- The other direction (an assembly into a sub-assembly template under a new root) is `assembly.convertToTemplate`.

## Working Example

```js
const { assemblyId, partTemplateId } = (await api.v1.part.convertToTemplate({ id: partId, assemblyName: 'Fixture' })).result
const a = (await api.v1.assembly.instance({ ownerId: assemblyId, productId: partTemplateId, name: 'Left' })).result
const b = (await api.v1.assembly.instance({ ownerId: assemblyId, productId: partTemplateId, name: 'Right' })).result
```

## Related

`assembly.instance` · `assembly.convertToTemplate` · `assembly.generic.md` (templates and instances) · `assembly.getMetadata`
