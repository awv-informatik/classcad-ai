# common.batch

Runs several API calls in one request, in order. A later job can use the result of an earlier one through a `${...}` reference, so a whole build (create part → feature → name it) fits into one call.

## Key Parameters

- `jobs` — required `Array<{ api, param?, resultName? }>`: `api` is the fully qualified name (`'v1.part.create'`), `param` its parameter object, `resultName` a name later jobs can refer to.
- `stopOnError` — `true` skips all remaining jobs after the first job that fails or whose reference cannot be resolved. Default `false`: the other jobs still run.

## References to earlier results

Write `"${...}"` as a string anywhere in `param` (nested objects and arrays are searched):

| Reference | Value |
|---|---|
| `"${part}"` | result of the job with `resultName: 'part'` |
| `"${1}"` | result of the job at index 1 (zero based) |
| `"${mp.volume}"`, `"${mp.cog.x}"` | a field of an object result |
| `"${faces[0][0]}"`, `"${9[0][1]}"` | an element of an array result |

- A parameter that is **exactly one reference** gets the value itself: an id stays an id, a number a number.
- A reference **inside a longer string** is replaced by text — and an id is then written with a `$` in front: `name: 'Box_${box}'` gives `Box_$54`. Do not build names from ids this way.
- A literal `${` is written `$${`: `'costs $${5}'` is stored as `costs ${5}`.
- Two jobs with the same `resultName`: the later one wins.
- A reference fails to resolve when the name or index does not exist, the job it points at ran later or failed, its result is VOID (`null`), or the path does not exist (`${mp.cog[0]}` — `cog` is `{ x, y, z }`). The job is then **not executed**: `The job 4 (v1.part.expression) has not been executed, because the reference ${mp.cog[0]} could not be resolved.` (code 1014).

## Return Value

`result` is one entry per **executed** job, in order (with `stopOnError: true` the array ends at the failed job):

| Job | Entry |
|---|---|
| succeeded | `{ result }` — only `result` |
| failed in the engine | `{ result: null, maxLevel: 51, messages: [...] }` |
| unknown API name, or unresolved reference | `{ result: null }` — the reason is in the outer `messages` |

The outer `maxLevel` is the worst level of all jobs; the outer `messages` collect every job's errors with `api: "v1.common.batch"`. All jobs fine → maxLevel 31, `messages: []`.

## Gotchas

- **In script hosts a failed job is an exception.** `run_script` and the training harness throw on maxLevel ≥ 51, so a batch with one failed job throws with all messages joined, and the per-job entries are lost. What the successful jobs did **stays in the model** — a batch is not a transaction. Read the model (`api.tree()`) before repeating it, or use `stopOnError: true` so nothing runs after the failure.
- Without `stopOnError`, jobs after a failed one still run — including ones that silently build on a missing step.
- `jobs: []` is valid → `result: []`.
- A VOID result (`setUserData`, `setObjectName`, `getExpression` for a missing name) cannot be referenced.

## Common Errors

- `The job N (api) has not been executed, because the reference ${x} could not be resolved.` (1014) — wrong name/index/path, or the referenced job failed.
- `Unknown command v1.fake.nonexistent` (1201) — bad API name.
- Any error of a job appears in the outer messages under `api: "v1.common.batch"`.

## Working Example

```js
const r = await api.v1.common.batch({
  stopOnError: true,
  jobs: [
    { api: 'v1.part.create', param: { name: 'Plate' }, resultName: 'part' },
    { api: 'v1.part.box', param: { id: '${part}', length: 80, width: 60, height: 40 }, resultName: 'box' },
    { api: 'v1.common.setUserData', param: { id: '${box}', key: 'material', value: 'aluminum' } },
    { api: 'v1.part.calculateMassProperties', param: { id: '${part}' }, resultName: 'mp' },
    { api: 'v1.part.expression', param: { id: '${part}', toCreate: [{ name: 'vol', value: '${mp.volume}' }] } },
  ],
})
const [partId, boxId] = [r.result[0].result, r.result[1].result] // 4, 54
```

## Related

Any API can be a job via its fully qualified name · envelope protocol: `generic.md`
