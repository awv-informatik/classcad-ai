# common.migrateReferencing

Converts the loaded model to a newer referencing version — the scheme features use to remember the faces and edges they refer to. A model keeps the version it was stored with; this call is how an existing model is moved forward.

Rarely needed by hand: `common.load` converts an older model to the engine's default version by itself and reports it in `result.referencingMigration`.

## Key Parameters

- `version` — required, the target version. Use `defaultReferencingVersion` from `common.getDatabaseSettings` (3).

## Return Value

`{ from, to, total, resolvedByPosition, invalid }`

- `total` — number of references converted (a fillet on two edges: 2)
- `resolvedByPosition` — names of references that could not be matched by identity and were repaired by their position; check these, a position match can pick a different element
- `invalid` — names of references that could not be repaired

## Gotchas

- **Never pass a version above `defaultReferencingVersion`.** The call answers with a result (`from: 3, to: 4`) at maxLevel 51 and leaves the model broken: `Operation ids do not match!`, `Failed to create box`.
- Downgrading is refused: `Cannot migrate referencing from version 2 to 1. Downgrading is not supported.`
- The same version is a no-op: `{ from: 2, to: 2, total: 0 }`.
- `version` missing → `The parameter "version" must be provided in the api call!`
- After a conversion `referencingVersion` in `getDatabaseSettings` is the new version, and the model recalculates as before (volume unchanged).

## Working Example

```js
const { referencingVersion, defaultReferencingVersion } = (await api.v1.common.getDatabaseSettings({})).result
if (referencingVersion < defaultReferencingVersion) {
  const m = (await api.v1.common.migrateReferencing({ version: defaultReferencingVersion })).result
  // { from: 2, to: 3, total: 2, resolvedByPosition: [], invalid: [] }
  if (m.invalid.length || m.resolvedByPosition.length) console.log('check these references', m)
}
```

## Related

`common.load` (`referencingMigration`) · `common.getDatabaseSettings` (`referencingVersion`, `defaultReferencingVersion`)
