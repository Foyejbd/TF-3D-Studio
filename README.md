# TF 3D Studio

A futuristic, responsive browser-based 3D modeling workspace using the Sculta WASM geometry engine and Three.js.

## What works in this starter

- Sculta WASM is loaded in the browser from `sculta-3d`.
- Prompt-to-model uses a **local deterministic rules/template generator**. It does not call an AI service and does not need an API key.
- Built-in prompt templates: smartphone, mug, table, chair, gear, hex nut, bolt, vase, and electronics enclosure.
- Editable Sculta-Pipe script and rebuild workflow.
- Three.js viewport with orbit, zoom, front/top/side views.
- GLB export, script export, localStorage project library, and GLB/GLTF import.
- Responsive layout for desktop and Android mobile browsers.

## Requirements

- Node.js 20 or newer recommended
- npm
- Modern browser with WebAssembly and WebGL2

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. On Android, run Vite with `--host 0.0.0.0` (already configured) and open the LAN URL from another device on the same network.

## Production build

```bash
npm run build
npm run preview
```

Upload the contents of `dist/` to any static hosting or PHP hosting public directory. This frontend does not require PHP or MySQL.

## How prompt generation works

`src/generator.js` converts recognized prompt keywords into Sculta-Pipe scripts. This is intentionally local and deterministic. It is not a general text-to-3D neural model. Unrecognized prompts create a generic beveled block. To add more object families, extend `promptToPipe()` with additional templates.

## Sculta integration

The app imports `sculta-3d` dynamically and calls:

```js
const glb = await sculta.exportMesh(scultaPipeSource, 'glb', { strict: true })
```

Sculta's project and API documentation:
- https://github.com/wrong-nebula/sculta
- https://www.npmjs.com/package/sculta-3d

Sculta is GPL-3.0. Review the upstream license and its obligations before redistributing a combined product.

## Notes / current scope

- GLB/GLTF are the supported import formats in this version.
- The generated geometry is CAD-style solid modeling, not sculpting, rigging, or character animation.
- The local prompt engine is a starter rules engine, not a local LLM. A genuine offline natural-language model would require shipping or downloading a separate model runtime and weights.
- Sculta-Pipe operations must follow the upstream DSL grammar. If an operation is unsupported in the installed Sculta release, edit the script and rebuild.
