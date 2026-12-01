// ─── MCP Tool Schema definitions ──────────────────────────────────────────────

import { DOCS_MAX_KEYS, DOCS_TOOL } from '@classcad/skill/discovery'
import type { McpToolSchema } from '../types'

export const TOOL_SCHEMAS: McpToolSchema[] = [
  {
    name: 'run_script',
    description:
      'Execute JavaScript against the CAD session — THE tool for any build that involves computation, ' +
      'repetition, or more than a handful of operations. The script runs as an async function body with:\n' +
      '• api.v1.<domain>.<method>(params) — ClassCAD calls, await-able, → { result, maxLevel, messages }. ' +
      'Typos throw immediately with suggestions.\n' +
      '• api.tree({ refresh? }) — the structure tree (id → node): find parts, features, sketches by class/name.\n' +
      '• api.graphic() — the live graphic payload (containers with face meshes, edges, vertices): ' +
      'find and FILTER GEOMETRY yourself — e.g. locate a bore wall by vertex radius, pick a point on a face. ' +
      'NOTE: face mesh/edge ids are payload-local (they rotate on re-tessellation) — to hand a face to another ' +
      'tool, return a world POINT on it, not its id. ' +
      'Exact tree/graphic shapes + selection idioms: docs(["DATA"]).\n' +
      '• api.facade / api.structure / api.selection — browser-only extras (guard with `if (api.facade)` for portable scripts).\n' +
      '• Math, full JS (variables, functions, loops), console.log/log(...) captured and returned.\n' +
      '• Use `return <value>` for the data you need back; keep it small (results are size-capped).\n' +
      'Compute values IN the script (trigonometry, loops over teeth/holes/segments) instead of ' +
      'inlining hand-evaluated numbers — but for sketch LAYOUT prefer constraints + dimensions: the ' +
      'solver computes the layout (see recipes/constrained-sketching). Scripts using only api.v1/tree/graphic run unchanged in the ' +
      'ClassCAD MCP and headless harnesses. No DOM/network access; the script must terminate ' +
      '(default timeout 180s on awaited work — the in-browser engine is slow per call, so give scripts room). ' +
      'Prefer FEW SUBSTANTIAL staged scripts over many micro-scripts: batch a whole stage, verify inside the ' +
      'script, return a compact summary — every extra round-trip costs context. State persists in the drawing ' +
      'between scripts.',
    inputSchema: {
      type: 'object',
      properties: {
        script: {
          type: 'string',
          description: 'JavaScript source. Executed as an async function body — use await directly, return a (small) summary value.',
        },
        label: {
          type: 'string',
          description: 'Short label describing what this script does (shown in the UI).',
        },
        timeoutMs: {
          type: 'number',
          description:
            'Optional timeout for awaited work in ms (default 180000, max 300000 — the in-browser engine is slower per call than a native worker; give big scripts room instead of splitting them).',
        },
      },
      required: ['script'],
    },
  },
  {
    name: 'tree',
    description:
      'Return the structure tree of the current drawing. ' +
      'Shows all nodes with id, class, name, and parent. Use this to discover object IDs.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'find',
    description: 'Search the structure tree by class and/or name substring. ' + 'Returns slim records (id, class, name, parent).',
    inputSchema: {
      type: 'object',
      properties: {
        type: {
          type: 'string',
          description: 'Match nodes whose class === type (e.g. "CC_Part", "CC_Box", "CC_WorkPlane").',
        },
        name: {
          type: 'string',
          description: 'Match nodes whose name contains this substring (case-insensitive).',
        },
      },
    },
  },
  {
    name: 'inspect',
    description: 'Return the full record for a single tree node by ID, including members and parent chain.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: ['string', 'number'],
          description: 'Node ID to inspect.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'get_selection',
    description: "Get the user's current selection in the 3D viewport. " + 'Returns an array of selected entity info objects.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'set_selection',
    description: 'Programmatically set (highlight) entities in the 3D viewport.',
    inputSchema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          description: 'Array of selection info objects to highlight.',
          items: {
            type: 'object',
            properties: {
              containerId: { type: 'number' },
              graphicId: { type: 'number' },
              prodRefId: { type: 'number' },
            },
          },
        },
      },
      required: ['items'],
    },
  },
  {
    name: 'list_methods',
    description:
      'Discover API methods. With NO arguments, lists the available namespaces. namespace="v1" lists documented ' +
      'ClassCAD methods (filter by domain/name). namespace="facade" or a buerli namespace ' +
      '(structure/interaction/selection/geometry/…) reflects its methods live (names only — call with a positional args array).',
    inputSchema: {
      type: 'object',
      properties: {
        namespace: {
          type: 'string',
          description: 'Which API to list: v1, facade, structure, interaction, selection, geometry, … (omit to list all namespaces).',
        },
        domain: {
          type: 'string',
          description: '(v1 only) Filter by domain: part, assembly, sketch, common, curve, solid, drawing2d, brep.',
        },
        filter: {
          type: 'string',
          description:
            '(v1 only) Search by intent/keyword. Matches method NAMES and SUMMARIES, ranked by relevance, and expands ' +
            'common CAD synonyms (e.g. "split" also finds slice/cut/section; "hole" finds bore/drill). Also returns `docs`: ' +
            'recipes/guides matching the topic (e.g. "shared parameters assembly" → recipes/assembly-parameters). Prefer describing ' +
            'the operation you want ("split solid", "cut", "fillet") over guessing an exact name.',
        },
      },
    },
  },
  {
    // Contract shared with the mcp host — single source in @classcad/skill/discovery.
    name: DOCS_TOOL.name,
    description:
      DOCS_TOOL.description +
      ' This host additionally resolves live browser namespace paths (e.g. "structure.calculateProductBounds"). ' +
      'The method index is in the system prompt.',
    inputSchema: {
      type: 'object',
      properties: {
        keys: {
          type: 'array',
          items: { type: 'string' },
          description: `Documentation keys to fetch (up to ${DOCS_MAX_KEYS}), e.g. ["recipes/constrained-sketching", "recipes/parametric-part", "v1.part.expression", "v1.part.extrusion", "v1.sketch.constraint", "v1.sketch.dimension"].`,
        },
      },
      required: ['keys'],
    },
  },
  {
    name: 'fetch_url',
    description:
      'Fetch ONE http/https URL through the local agent proxy and return its content — a single GET, ' +
      'not a browser: no link following, no sessions, no logins, no cookies. Use it to read a spec page, ' +
      'a datasheet, an API/JSON endpoint, or to pull a reference DRAWING or PHOTO the user linked.\n' +
      'Returns readable text for HTML/JSON/plain text, or the picture itself for png/jpeg/gif/webp. ' +
      'A fetched image becomes a REFERENCE IMAGE for this conversation — the verification gates arm on it ' +
      'exactly as if the user had attached it, so read it with perception readers before building.\n' +
      'LIMIT — worth knowing before you reach for it: a plain fetch cannot run JavaScript. Sites that ' +
      'render their content client-side return a near-empty shell; static pages, documentation, raw files ' +
      'and JSON endpoints work fine. When a page comes back empty, prefer a direct resource URL (the image ' +
      'file itself, a raw/export link, an API endpoint) or ask the user to paste the content instead of ' +
      'retrying the same page.\n' +
      'Only http/https on ports 80/443; private, loopback and link-local addresses are refused by the proxy.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Absolute http(s) URL to fetch.' },
        reason: { type: 'string', description: 'Short note on what you expect to find (shown in the UI).' },
      },
      required: ['url'],
    },
  },
  {
    name: 'snapshot',
    description:
      'Render the drawing as a PNG — DETERMINISTIC by default: standard views, whole model in frame, ' +
      'reproducible (independent of what the user has zoomed/rotated to). Verification options: ' +
      'section (cut through internals), sheet (four labeled views in one image), drawing (technical drawing: ' +
      'front/top/side with hidden lines dashed, placed first- or third-angle — compare against a reference drawing), ' +
      'lines (line style: visible edges solid, hidden dashed), highlight/highlightAt ' +
      '(faces/edges in signal color — use highlightAt with world POINTS across tool calls, face ids are ' +
      'payload-local), markers (probe crosshairs), sketchOverlay (sketch curves on their real plane), ' +
      'annotate (extents + axes triad + scale bar), xray (hidden geometry shines through), colors ' +
      '"distinct" (one color per body), frame (pin an earlier snapshot\'s reported frame for ' +
      'pixel-comparable before/after). Snapshots do not regenerate by default. Keep recalc:false for solid.*/entity-injection sessions. ' +
      'Use snapshots when a visual check genuinely helps — not after every step.',
    inputSchema: {
      type: 'object',
      properties: {
        label: {
          type: 'string',
          description: 'Short label describing what this snapshot shows. Default: "render".',
        },
        width: { type: 'number', description: 'Image width in pixels (default 1024).' },
        height: { type: 'number', description: 'Image height in pixels (default 768).' },
        view: {
          type: ['string', 'object'],
          description:
            'Camera: "iso" (default) | "top" | "bottom" | "front" | "back" | "left" | "right", or an ' +
            'arbitrary orthographic camera { azimuth, elevation } (degrees, Z-up; 0/0 = front) / { direction: [x,y,z], up? }.',
          additionalProperties: true,
        },
        zoom: { type: 'number', description: 'Multiplier on the auto-fit scale (>1 zooms in).' },
        lookAt: {
          type: 'array',
          items: { type: 'number' },
          description: 'World point [x,y,z] that lands at the image center.',
        },
        layers: {
          type: 'array',
          items: { type: 'string', enum: ['solid', 'sketch', 'curves', 'workgeo'] },
          description: 'Content layers to render. Default ["solid"].',
        },
        colors: {
          type: 'string',
          enum: ['native', 'distinct'],
          description: '"native" (default): the model\'s own colors. "distinct": one palette color per body — booleans/splits/patterns.',
        },
        section: {
          type: 'object',
          properties: {
            origin: { type: 'array', items: { type: 'number' } },
            normal: { type: 'array', items: { type: 'number' } },
            cap: { type: 'boolean' },
          },
          description: 'Cut the solids at a plane; the positive side of the normal is removed. The cut faces are filled and hatched like a drawing\'s section (wall thicknesses, bores and pockets read directly); cap: false leaves the cut open with interior walls shaded. Combine with drawing for a section view.',
        },
        sheet: {
          // anyOf, not type:['boolean','array'] — Copilot's Gemini rejects mixed
          // type unions containing 'array' with "invalid request body" (measured
          // 2026-08-20; every write errored until snapshot's schema was isolated).
          anyOf: [{ type: 'boolean' }, { type: 'array', items: {} }],
          description:
            'Multi-view sheet in ONE image. true or an array of 4 views = quadrants (default top/iso/front/right, shared ortho scale). An array of 2 views = side-by-side panels labeled A | B — use for the mirror check: [matched view, same view with negated azimuth] in a single render.',
        },
        lines: {
          type: 'boolean',
          description:
            'Line style instead of shading: visible edges and silhouettes solid, hidden edges dashed. Hidden lines show bores, pockets, hollow vs solid. Works for the single view and every sheet panel.',
        },
        drawing: {
          // anyOf for the same Gemini reason as sheet.
          anyOf: [
            { type: 'boolean' },
            { type: 'string', enum: ['first-angle', 'third-angle'] },
            {
              type: 'object',
              properties: {
                projection: { type: 'string', enum: ['first-angle', 'third-angle'] },
                side: { type: 'string', enum: ['left', 'right'] },
                iso: { type: 'boolean' },
              },
            },
          ],
          description:
            'Technical drawing in ONE image: front, top and side view in line style (hidden edges dashed), aligned at one scale, plus a shaded iso. "first-angle" (ISO E, Europe; true): top view BELOW front, view from the left RIGHT of it. "third-angle" (ISO A, US): top view ABOVE front, view from the right RIGHT of it. Use the method of the reference drawing, then compare view by view. Takes precedence over sheet.',
        },
        highlight: {
          type: 'array',
          items: { type: 'number' },
          description:
            'Ids in signal color (container/solid/face-mesh/edge). Face/edge ids are payload-local — across tool calls use highlightAt.',
        },
        highlightAt: {
          type: 'array',
          items: { type: 'array', items: { type: 'number' } },
          description:
            'World points [[x,y,z],…]: the closest FACE in the rendered payload is highlighted per point (geometrically anchored — robust).',
        },
        markers: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              position: { type: 'array', items: { type: 'number' } },
              label: { type: 'string' },
              color: { type: 'array', items: { type: 'number' } },
            },
          },
          description: 'Probe markers (crosshair + label) at world coordinates, drawn on top.',
        },
        sketchOverlay: { type: 'boolean', description: 'Draw sketch curves in 3D on their actual plane over the solid render.' },
        annotate: { type: 'boolean', description: 'Measurement overlay: bbox extents, view-oriented axes triad, scale bar.' },
        xray: { type: 'boolean', description: 'Translucent bodies — hidden geometry shines through.' },
        frame: {
          type: 'object',
          properties: { scale: { type: 'number' }, midX: { type: 'number' }, midY: { type: 'number' } },
          description: 'Pin the frame reported by an earlier snapshot (same view/size) for pixel-comparable before/after.',
        },
        recalc: {
          type: 'boolean',
          description: 'Default false. MUST stay false for solid.*/entity-injection sessions (a recalc invalidates curve shape ids and can destroy injected bodies).',
        },
      },
    },
  },
  {
    name: 'load_file',
    description:
      'Import a user-attached CAD file (STEP, IGES, STL, etc.) into the current drawing. ' +
      'Use the exact file name shown in the "Attached files" note of the user message. ' +
      'After loading, call tree/find to locate the imported geometry, then operate on it.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Exact name of the attached file to import (as listed in the attachment note).',
        },
      },
      required: ['name'],
    },
  },
  {
    name: 'download',
    description:
      'Export the current model to a file and offer it to the user as a DOWNLOAD BUTTON in the chat. ' +
      'Use this whenever the user wants to save, export, or download the model — the app runs in a ' +
      'browser sandbox and cannot write to disk on its own, so the user must click the button to save. ' +
      'Do NOT use v1.common.save for this: its data string is returned to you, not to the user, and ' +
      'cannot reach their disk. This tool keeps the bytes app-side and renders a one-click download. ' +
      'Formats: STEP (CAD interchange, keeps assembly), STL (mesh / 3D printing), OFB (native buerli, reloadable).',
    inputSchema: {
      type: 'object',
      properties: {
        format: {
          type: 'string',
          enum: ['STEP', 'STL', 'OFB'],
          description: 'Export format. STEP = CAD interchange (default), STL = mesh, OFB = native buerli save.',
        },
        filename: {
          type: 'string',
          description: 'Optional base file name (the correct extension is added automatically). Default: "model".',
        },
      },
    },
  },
  {
    name: 'checkpoint',
    description:
      'Save the ENTIRE current drawing state app-side (in-memory) so it can be restored later. ' +
      'Take a checkpoint BEFORE any risky multi-step sequence (booleans over many bodies, big ' +
      'regenerations, experimental approaches) — then a failed attempt costs one restore instead of ' +
      'undo/delete archaeology. Cheap; keeps the last 5 per drawing (page-lifetime only).',
    inputSchema: {
      type: 'object',
      properties: {
        label: {
          type: 'string',
          description: 'Name for this checkpoint (e.g. "before-teeth-cut"). Reusing a label overwrites it.',
        },
      },
    },
  },
  {
    name: 'restore',
    description:
      'Replace the current drawing with a previously saved checkpoint — the clean way to start a ' +
      'failed sequence over. All ids created after the checkpoint become stale: re-read them ' +
      '(tree/find) before further operations. Without a label, restores the most recent checkpoint.',
    inputSchema: {
      type: 'object',
      properties: {
        label: {
          type: 'string',
          description: 'Checkpoint name to restore. Omit for the most recent one.',
        },
      },
    },
  },
  {
    name: 'notes',
    description:
      'Your persistent scratchpad for this drawing — survives even when old tool results are pruned ' +
      'from the conversation. On long tasks, keep a CURRENT plan here: steps done, key ids ' +
      '(part/feature/sketch ids you will need again), next action. Rewrite with "set" when it gets ' +
      'stale — this is working state, not a log. Read it back with "get" whenever you lost track.',
    inputSchema: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['get', 'set', 'append'],
          description: '"get" returns the notes, "set" replaces them, "append" adds a line.',
        },
        text: {
          type: 'string',
          description: 'The notes content (for set/append).',
        },
      },
      required: ['action'],
    },
  },
  {
    name: 'delegate',
    description:
      'Delegate a focused sub-task to a specialist sub-agent. The sub-agent has access to all ' +
      'the same tools but operates with a scoped persona and goal. Use this for complex tasks ' +
      'that benefit from separation of concerns (e.g. delegate sketching to the sketch specialist ' +
      'while you focus on the overall part structure).\n\n' +
      'Do NOT delegate what one script can compute: N read-only queries over the same drawing ' +
      '(bounds, mass properties, tree lookups) are ONE run_script with a loop — a delegate per query ' +
      'pays LLM rounds for a for-loop. Delegate JUDGMENT and multi-step sub-builds, not arithmetic.\n' +
      'Independent sub-tasks: compose ALL goals first, then emit every delegate call in ONE response — ' +
      'same-response calls run concurrently; emitting them one by one as you write them serializes the ' +
      'work (measured: announced "in parallel", ran 4× sequential).\n\n' +
      'Available agents: sketch, boolean, fillet_chamfer, assembly, analysis, perception.\n' +
      'The perception agent is a FRESH-EYES image reader: it sees only the attached image(s) and EXACTLY ONE ' +
      'binary image-space question, with no task context (pass withImages: true). One reader per question — ' +
      'for several questions, emit several delegate calls in the SAME response so they run in parallel; a ' +
      'multi-question goal is rejected.\n' +
      'You can also use any custom name — it will run with a generic specialist prompt.',
    inputSchema: {
      type: 'object',
      properties: {
        agent: {
          type: 'string',
          description:
            'Name of the specialist to delegate to: sketch, boolean, fillet_chamfer, assembly, analysis, perception, or a custom name.',
        },
        goal: {
          type: 'string',
          description:
            'Clear, specific goal for the sub-agent. Include all necessary context (IDs, dimensions, constraints). For perception: exactly ONE binary question, nothing else.',
        },
        withImages: {
          type: 'boolean',
          description:
            'Pass the images attached to the CURRENT user message on to the sub-agent (required for perception delegations — the sub-agent cannot see them otherwise).',
        },
        withSnapshots: {
          type: 'boolean',
          description:
            'Pass your last snapshot render(s) on to the sub-agent. Combine with withImages for the mirror check: the reader then holds BOTH the reference and your A|B pair and can judge which panel matches the reference itself — instead of you comparing a render against your own written record, which cannot detect a mirrored record.',
        },
      },
      required: ['agent', 'goal'],
    },
  },
  {
    name: 'ask_user',
    description:
      'Ask the user blocking question(s). Calling this ENDS YOUR TURN: the questions are shown to the user ' +
      'and their reply arrives as the next user message — there is nothing to wait for or assume in the ' +
      'meantime. Use it for facts that are genuinely UNDECIDABLE from the input (hidden bore ends, ambiguous ' +
      'dimensions, missing values, intent that reads two ways) — not for anything you can measure, probe or ' +
      'look up yourself. Batch ALL open questions into ONE call, each with your best reading as a default so ' +
      'a one-word reply unblocks you. Sub-agents cannot use this tool — they report open questions in their ' +
      'summary instead.',
    inputSchema: {
      type: 'object',
      properties: {
        questions: {
          type: 'string',
          description:
            'The complete batched question text (markdown). Number the items; state your default per item so ' +
            '"defaults ok" is a sufficient answer.',
        },
      },
      required: ['questions'],
    },
  },
]
