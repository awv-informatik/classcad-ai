#!/usr/bin/env node
// release-check.mjs — before a release: do the versions agree, and what is new?
//
//   node scripts/release-check.mjs [mcp-vX.Y.Z]
//
// Checks that the MCP's version is the same in packages/mcp/package.json, the
// VERSION constant (src/mcp-server.ts), server.json (top level and its npm
// package) and the Claude plugin (plugins/classcad: plugin.json and the package
// pinned in launch.mjs), and matches the tag when one is given, that the
// app is there to be packed, and that every @classcad/api-js the release is
// made with is the ClassCAD release its engine runs. Then prints, one per line,
// the package directories whose current version is not on npm yet — in
// dependency order, the order they must be published in. Exit 1 on a mismatch.
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const PACKAGES = ['skill', 'script', 'renderer', 'buerli-ai', 'mcp']
const json = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'))
const fail = msg => {
  console.error(`release-check: ${msg}`)
  process.exit(1)
}

const pkg = json('packages/mcp/package.json')
const server = json('packages/mcp/server.json')
const constant = /export const VERSION = '([^']+)'/.exec(readFileSync(new URL('../packages/mcp/src/mcp-server.ts', import.meta.url), 'utf8'))?.[1]
const versions = {
  'package.json': pkg.version,
  'mcp-server.ts VERSION': constant,
  'server.json version': server.version,
  'server.json package version': server.packages?.[0]?.version,
}
const tag = process.argv[2]
if (tag) versions[`tag ${tag}`] = tag.replace(/^mcp-v/, '')
if (new Set(Object.values(versions)).size !== 1) fail(`versions disagree: ${JSON.stringify(versions)}`)
if (pkg.mcpName !== server.name) fail(`mcpName ${pkg.mcpName} is not server.json name ${server.name}`)
if (server.packages?.[0]?.identifier !== pkg.name) fail(`server.json points at ${server.packages?.[0]?.identifier}, not ${pkg.name}`)

// The Claude plugin pins the MCP to an exact version (the directory requires it): same version, same package.
const plugin = json('plugins/classcad/.claude-plugin/plugin.json')
const launcher = readFileSync(new URL('../plugins/classcad/launch.mjs', import.meta.url), 'utf8')
const pinned = /const PACKAGE = '([^']+)'/.exec(launcher)?.[1]
if (plugin.version !== pkg.version) fail(`plugins/classcad plugin.json version ${plugin.version} is not ${pkg.version}`)
if (pinned !== `${pkg.name}@${pkg.version}`) fail(`plugins/classcad/launch.mjs runs ${pinned}, not ${pkg.name}@${pkg.version}`)

// The MCP carries the app that docks into its sessions (packages/mcp/app, built by `npm run build:app`).
// A release without it would quietly show the read-only view instead.
if (!existsSync(new URL('../packages/mcp/app/index.html', import.meta.url)))
  fail('packages/mcp/app/ is missing: the release would go out without the app. Build it (npm run build:app -w @classcad/mcp), then build again.')

// The MCP runs one ClassCAD engine: the release DEFAULT_WASM_VERSION names, fetched from awvstatic.com's
// release path. What talks to it is written against @classcad/api-js, the API of one ClassCAD version: the
// repository's own (the script tooling), the skill's (its API reference is made from it), and the one in the
// app, which the SDK's client brings along, as the page pins it and as the modeler in it does. Each must be
// the engine's release, or the app or the reference speaks another API than the engine. A beta of the SDK
// is as a rule built against an alpha of ClassCAD, so the app pins stable versions, or a beta that is built
// against the engine's release. Read from what is installed, where node finds it: the version is what the
// package says of itself, not what a pin's URL says.
const root = realpathSync(fileURLToPath(new URL('..', import.meta.url)))
const engine = /export const DEFAULT_WASM_VERSION = '([^']+)'/.exec(readFileSync(join(root, 'packages/mcp/src/engine/wasm.ts'), 'utf8'))?.[1]
if (!engine) fail('DEFAULT_WASM_VERSION is not in packages/mcp/src/engine/wasm.ts')
// The SDK's client (under its name since sdkjs 3.0.0 and before it) and the modeler.
const CLIENT = ['@classcad/client', '@buerli.io/classcad']
const MODELER = ['@classcad/modeler']
const manifest = dir => JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
// where node loads a package from, for code in a directory: the nearest node_modules that has it
const find = (name, from) => {
  for (let dir = from; ; dir = dirname(dir)) {
    const found = join(dir, 'node_modules', name)
    if (existsSync(join(found, 'package.json'))) return realpathSync(found)
    if (dir === root || dirname(dir) === dir) return undefined
  }
}
// the one of these packages the package in a directory depends on, as it is installed for it
const dependency = (names, dir, what) => {
  const where = relative(root, dir).split(sep).join('/')
  const name = names.find(n => manifest(dir).dependencies?.[n])
  if (!name) fail(`${where} ${names.length === 1 ? `does not depend on ${names[0]}` : `depends on neither ${names.join(' nor ')}`}, the ${what}: no telling which ClassCAD the app is built against`)
  return find(name, dir) ?? fail(`${name} is not installed for ${where}: npm install`)
}
const appDir = join(root, 'packages/app')
const client = dependency(CLIENT, appDir, "SDK's client")
const modeler = dependency(MODELER, appDir, 'modeler')
const itsClient = dependency(CLIENT, modeler, "SDK's client")
const described = dir => `${manifest(dir).name}@${manifest(dir).version}`
const builtAgainst = [
  ['package.json', root],
  ['packages/skill', join(root, 'packages/skill')],
  [`packages/app, ${described(client)}`, client],
  // the same copy when the page and the modeler pin the same client, which is then named once
  ...(itsClient === client ? [] : [[`packages/app, ${described(modeler)} with ${described(itsClient)}`, itsClient]]),
].map(([where, from]) => {
  const dir = find('@classcad/api-js', from) ?? fail(`@classcad/api-js is not installed for ${where}: npm install`)
  const { CLASSCAD_VERSION, CLASSCAD_VERSION_QUALITY } = createRequire(join(dir, 'package.json'))(dir)
  return { where, version: CLASSCAD_VERSION, quality: CLASSCAD_VERSION_QUALITY }
})
for (const { where, version, quality } of builtAgainst) console.error(`@classcad/api-js ${version} (${quality}): ${where}`)
const other = builtAgainst.filter(api => api.version !== engine)
if (other.length > 0)
  fail(
    `the engine is ClassCAD ${engine} (DEFAULT_WASM_VERSION), but @classcad/api-js is ${other.map(api => `${api.version} (${api.quality}) in ${api.where}`).join(', ')}. ` +
      'Move them together: DEFAULT_WASM_VERSION in packages/mcp/src/engine/wasm.ts, @classcad/api-js in package.json and packages/skill/package.json, ' +
      "and the SDK's client and the modeler in packages/app/package.json at versions built against that release.",
  )

const toPublish = []
for (const dir of PACKAGES) {
  const { name, version } = json(`packages/${dir}/package.json`)
  const res = await fetch(`https://registry.npmjs.org/${name.replace('/', '%2f')}/${version}`)
  if (res.status === 404) toPublish.push(dir)
  else if (!res.ok) fail(`npm answered ${res.status} for ${name}@${version}`)
  console.error(`${name}@${version}: ${res.status === 404 ? 'new' : 'already on npm'}`)
}
console.log(toPublish.join('\n'))
