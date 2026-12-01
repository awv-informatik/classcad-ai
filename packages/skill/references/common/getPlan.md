# common.getPlan

Returns what the engine's key allows: the plan and its export formats. No parameters. For apps that must act on the plan (grey out an export); modelling does not depend on it.

## Return Value

`{ plan, label?, exportFormats?, fileTypes?, apis?, engine?, origins?, validUntil?, rights? }`

- `plan` — the plan's id (`"free"`, `"solo"`, `"contract"`, …). **`""` means a key without a plan: every format is allowed.** A local worker (`classcad-cli worker`) answers exactly `{ plan: "" }` — all other fields are absent.
- `exportFormats` — e.g. `["stl", "step", "ofb"]`, or `["*"]` for every format.

Read every field except `plan` as optional.

## Working Example

```js
const plan = (await api.v1.common.getPlan({})).result
const canStep = plan.plan === '' || !plan.exportFormats || plan.exportFormats.includes('*') || plan.exportFormats.includes('step')
```

## Related

`PLANS.md` — what each plan enables · the MCP's `account` tool reports the signed-in account's plan
