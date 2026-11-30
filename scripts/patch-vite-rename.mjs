// Windows dev fix for Vite 8's dependency optimizer.
// After bundling deps, Vite renames `node_modules/.vite/deps_ssr_temp_*` to `deps_ssr`, retrying an
// EPERM for only 5 s. Windows Defender scans the ~1,700 new files (three.js, drei) for longer, so
// `npm run dev` fails with "EPERM: operation not permitted, rename …deps_ssr_temp_… -> …deps_ssr".
// This raises the retry window to 60 s. Runs on postinstall; does nothing on macOS/Linux, when
// already patched, or once Vite changes the line (re-check then).
import { readFileSync, writeFileSync, existsSync } from "node:fs";

if (process.platform !== "win32") process.exit(0);

const file = "node_modules/vite/dist/node/chunks/node.js";
if (!existsSync(file)) process.exit(0);

const BEFORE = "const GRACEFUL_RENAME_TIMEOUT = 5e3;";
const AFTER = "const GRACEFUL_RENAME_TIMEOUT = 6e4;";

let source = readFileSync(file, "utf8");
if (source.includes(AFTER)) process.exit(0);
if (!source.includes(BEFORE)) {
  console.warn("[patch-vite-rename] Vite code changed; patch skipped. If `npm run dev` fails with EPERM on rename, re-check.");
  process.exit(0);
}
writeFileSync(file, source.replace(BEFORE, AFTER));
console.log("[patch-vite-rename] raised Vite's Windows rename timeout to 60 s.");
