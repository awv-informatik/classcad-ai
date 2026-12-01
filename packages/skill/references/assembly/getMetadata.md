# assembly.getMetadata

The overview of an assembly in one call: the instance tree with names and products, every product with its number of occurrences, and for the root the volume, centre of gravity and bounding box. The quickest way to find instances and templates again by name — after `importDefinition`, `common.load`, or when attaching to a model built earlier.

## Key Parameters

- `id` — assembly root or an assembly template. **Optional** (default: the root). A part template or an instance is refused (`wrong id type … ["assembly"]`); for a part use `part.getMetadata`.

## Return Value

```js
{
  id: 12, name: 'Fixture',
  instances: [                                   // nested through sub-assemblies
    { id: 219, name: 'PlateA', product: { id: 24, name: 'Plate', kind: 'part' } },
    { id: 227, name: 'SubA', product: { id: 209, name: 'Sub', kind: 'assembly' },
      instances: [{ id: 225, name: 'SubPin', product: { id: 144, name: 'Pin', kind: 'part' } }] },
  ],
  products: [{ id: 144, name: 'Pin', kind: 'part', count: 3, ident: 'pin-1' }, …],   // each product once; ident only if one is set
  instanceCount: { parts: 4, assemblies: 1 },    // whole structure
  massProperties: { cog: { x, y, z }, volume },  // root only, only with solids
  boundingBox: { min: { x, y, z }, max: { x, y, z } },  // root only, only with solids
}
```

- `products[].count` counts occurrences in the whole structure: a pin placed twice in the root and once inside a sub-assembly has `count: 3`.
- **`massProperties` and `boundingBox` exist for the root only**, and only when the parts have solids: an assembly template, an empty assembly, and an assembly of SCG parts that have not been rebuilt return neither key.
- No `inertia` for an assembly (its parts may differ in density). `cog` is the volume-weighted centre.
- `boundingBox` is 0.00002 larger than the geometry on every side.

## Working Example

```js
const md = (await api.v1.assembly.getMetadata({})).result
const byName = (list, name) => list.find((x) => x.name === name)
const pinTemplateId = byName(md.products, 'Pin').id
const plateInstanceId = byName(md.instances, 'PlateA').id
```

## Related

`part.getMetadata` · `assembly.calculateMassProperties` · `assembly.getCurrentProduct` · `STRUCTURE.md` (the assembly tree in `api.tree()`)
