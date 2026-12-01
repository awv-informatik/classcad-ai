# part.getMetadata

One call for the overview of a part: name, expressions, how many bodies, mass properties and bounding box. Use it to verify a finished part (extents, volume, body count) or to describe it to a system that does not load the geometry.

## Key Parameters

- `id` — part id (also a part template inside an assembly). **Optional**: without it the current product is described. A feature id is refused (`wrong id type … ["part"]`).

## Return Value

```js
{
  id: 4, name: 'Meta',
  expressions: [{ name: 'A', expression: 'L * W', value: 4800 }, { name: 'W', expression: '', value: 60 }], // sorted by name
  entityCount: { solids: 2, sheets: 0, curves: 0 },
  massProperties: { cog: { x, y, z }, volume, inertia: [[…], […], […]] }, // only with solids
  boundingBox: { min: { x, y, z }, max: { x, y, z } },                     // only with geometry
}
```

- A part without geometry has **no** `massProperties` and `boundingBox` keys — test for them.
- `boundingBox` is 0.00002 larger on every side than the geometry (80 → 80.00002, 0 → −0.00002): compare with a tolerance, do not test for equality.
- `massProperties` is what `part.calculateMassProperties` returns (`inertia` about `cog`, per unit density).
- `entityCount.solids` counts bodies: 2 means the part is not one piece — after a build that should be one body, a quick check that every boolean took.

## Working Example

```js
const md = (await api.v1.part.getMetadata({ id: partId })).result
const size = md.boundingBox && ['x', 'y', 'z'].map((k) => +(md.boundingBox.max[k] - md.boundingBox.min[k]).toFixed(3))
console.log(md.entityCount.solids, 'solid(s)', size, md.massProperties?.volume)
```

## Related

`part.calculateMassProperties` · `part.getExpression` · `assembly.getMetadata`
