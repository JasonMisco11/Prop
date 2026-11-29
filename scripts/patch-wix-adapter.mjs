// Windows build fix for @wix/astro-wix-hosting-adapter (3.0.4 and 3.0.5).
// The adapter hands @astrojs/cloudflare an absolute path to its generated `.wix/wrangler.json`.
// Cloudflare then calls `new URL(configPath, root)`: on Windows `C:\…` parses as a URL with the
// scheme `c:`, and `fileURLToPath` throws "The URL must be of scheme file", so `wix build` fails.
// This passes the same file as a path relative to the project root instead. Runs on postinstall;
// does nothing on macOS/Linux, when already patched, or once Wix changes the line (re-check then).
import { readFileSync, writeFileSync, existsSync } from "node:fs";

if (process.platform !== "win32") process.exit(0);

const file = "node_modules/@wix/astro-wix-hosting-adapter/build/backend-runtime/index.mjs";
if (!existsSync(file)) process.exit(0);

const BEFORE_CONFIG = "configPath: options?.configPath ?? generatedConfigPath";
const AFTER_CONFIG =
  'configPath: options?.configPath ?? (generatedConfigPath && relative(fileURLToPath(params.config.root), generatedConfigPath).split("\\\\").join("/"))';
const BEFORE_IMPORT = 'import { dirname, join } from "node:path";';
const AFTER_IMPORT = 'import { dirname, join, relative } from "node:path";';

let source = readFileSync(file, "utf8");
if (source.includes(AFTER_CONFIG)) process.exit(0);
if (!source.includes(BEFORE_CONFIG) || !source.includes(BEFORE_IMPORT)) {
  console.warn("[patch-wix-adapter] adapter code changed; patch skipped. If `wix build` fails on Windows, re-check.");
  process.exit(0);
}
source = source.replace(BEFORE_IMPORT, AFTER_IMPORT).replace(BEFORE_CONFIG, AFTER_CONFIG);
writeFileSync(file, source);
console.log("[patch-wix-adapter] patched the Windows config path.");
