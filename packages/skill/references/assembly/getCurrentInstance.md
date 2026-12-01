# assembly.getCurrentInstance

Returns the instance made current with `assembly.setCurrentInstance` — the node of the assembly tree that is being edited in place. No parameters.

## Return Value

- An instance id after `setCurrentInstance({ id })`. `getCurrentProduct` then returns that instance's template.
- **The root assembly id** when no instance was selected (a fresh assembly: both `getCurrentInstance` and `getCurrentProduct` return the root).
- It keeps its value when only the product is changed with `setCurrentProduct`.
- In a part drawing or an empty drawing: error, `Assembly building is not initialized!` (maxLevel 51).

## Working Example

```js
await api.v1.assembly.setCurrentInstance({ id: pinInstanceId })
const inst = (await api.v1.assembly.getCurrentInstance({})).result   // pinInstanceId
const tmpl = (await api.v1.assembly.getCurrentProduct({})).result    // the Pin template
```

## Related

`assembly.setCurrentInstance` · `assembly.getCurrentProduct` · `assembly.setCurrentProduct`
