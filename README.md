# Vanadium Dev

The marketing site for the Vanadium Dev Windows app, published at https://vanadiumdev.pages.dev/.

## Develop and test

Use Node 22 or newer. Run `npm ci` if a lockfile is present, otherwise `npm install`, then `npm run dev`. Alternatively, serve the repository root with any static server. Run `node test.mjs` to check the production bundle, content, links, metadata, and HTTP behavior. Packaging and tests need no external dependencies.

## Publish

Run `node pack.mjs /tmp/_worker.js`. Upload that file as the Pages advanced-mode worker on the Cloudflare Pages project `vanadiumdev` using Direct Upload, with an empty asset manifest and production branch `main`. All public routes and their assets are packaged in the worker. Source files, tests and the development server are excluded. Deploy a preview with a different branch name to test changes first. Set PREVIEW=1 when packaging only to include the /layout responsive preview. GitHub source changes need a new deployment.

Downloads resolve through https://github.com/farhajmaaz-eng/VanDev-Releases/releases/latest/download/Vanadium-Setup.exe. The latest public release should always include that exact asset name. No website deployment is needed when an installer ships. The Blender download follows the same convention. When beta terms or performance claims change, update the visible text, JSON-LD and llms.txt together.

## Media

The dashboard, appearance and two Insights screens are supplied Vanadium UI captures. The dashboard folder and chat history are removed in the asset itself. The hero uses custom 3D geometry rendered offline. The interactive VSL preview uses the same part list for geometry, code and batch counts. It runs in the browser and does not time or connect to Studio. The product logo matches the supplied brand mark. The bundled Geist typeface is distributed with its OFL license in assets/.
