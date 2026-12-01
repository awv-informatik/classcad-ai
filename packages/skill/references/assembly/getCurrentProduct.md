# assembly.getCurrentProduct

Returns the id of the current product — the product new features and instances go to when a call does not name one. No parameters.

## Return Value

| State of the drawing | Result |
|---|---|
| assembly, nothing selected | the root assembly id |
| after `setCurrentInstance(instance of a part)` | that part template's id |
| after `setCurrentInstance(instance of a sub-assembly)` | that assembly template's id |
| after `setCurrentProduct(id)` | `id` |
| after `part.convertToTemplate` | the new root assembly |
| a part drawing (`part.create`) | the part id |
| empty drawing | error (maxLevel 51) — nothing is initialised yet |

`part.getCurrentProduct` answers the same question for parts only: it returns the id when the current product is a part and `null` when it is an assembly.

## Gotchas

- `assembly.setCurrentProduct` returns the **previous** current product, not the one just set — read the new state with this call.
- `setCurrentProduct` does not touch the current instance: `getCurrentInstance` can still name the instance selected before.

## Working Example

```js
const current = (await api.v1.assembly.getCurrentProduct({})).result
const partId = (await api.v1.part.getCurrentProduct({})).result // null → the current product is an assembly
```

## Related

`assembly.setCurrentProduct` · `assembly.setCurrentInstance` · `assembly.getCurrentInstance` · `part.getCurrentProduct`
