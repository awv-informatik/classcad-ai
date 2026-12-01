# part.getCurrentProduct

Returns the id of the current part: the part of the drawing, or the part template that was made current in an assembly. No parameters.

## Return Value

The part id, or `null` when the current product is an assembly (or nothing is loaded) — not an error (maxLevel 31).

- In a part drawing: the id from `part.create` (4). `assembly.getCurrentProduct` returns the same id there.
- After `part.convertToTemplate` or in any assembly: `null`, because the current product is the assembly root. Ask `assembly.getCurrentProduct` for that.

## Use

A script that attaches to an existing drawing gets the part to work on without searching `api.tree()`:

```js
const partId = (await api.v1.part.getCurrentProduct({})).result
if (partId === null) throw new Error('the drawing is an assembly (or empty)')
```

## Related

`assembly.getCurrentProduct` · `assembly.setCurrentProduct` · `part.getMetadata` (without `id`: the current product)
