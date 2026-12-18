#!/usr/bin/env node
/**
 * build-static.js — GitHub Pages static export build.
 *
 * Moves src/app/api outside the app router (into a hidden dir at
 * project root), runs `next build` (output:"export"), then restores
 * src/app/api. Next.js discovers routes by file location, so the
 * directory must be completely outside src/app for the build to
 * ignore it.
 */
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const apiDir = path.join(root, "src", "app", "api");
const hiddenDir = path.join(root, ".api-routes-hidden");

function exists(p) {
  return fs.existsSync(p);
}

function rmrf(p) {
  if (exists(p)) fs.rmSync(p, { recursive: true, force: true });
}

// 0. Clear stale .next cache so the generated validator.ts does not
//    reference API routes that are about to be moved out of src/app.
//    (Leaving it alone causes "Cannot find module .../route.js" errors.)
rmrf(path.join(root, ".next"));

// 1. Move API routes completely outside src/app.
if (exists(apiDir)) {
  rmrf(hiddenDir);
  fs.cpSync(apiDir, hiddenDir, { recursive: true });
  rmrf(apiDir);
  console.log("[build:static] Moved src/app/api → .api-routes-hidden");
}

let buildFailed = false;
try {
  // 2. Run the static export build. REACT_APP_STATIC=true enables
  //    `output: "export"` in next.config.ts (the default is a server build).
  const previousEnv = process.env.REACT_APP_STATIC;
  process.env.REACT_APP_STATIC = "true";
  execSync("npm run build", {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, REACT_APP_STATIC: "true" },
  });
  process.env.REACT_APP_STATIC = previousEnv;
} catch (err) {
  buildFailed = true;
  console.error("[build:static] Build failed, restoring API routes...");
} finally {
  // 3. Always restore, even if the build failed.
  if (exists(hiddenDir)) {
    rmrf(apiDir);
    fs.cpSync(hiddenDir, apiDir, { recursive: true });
    rmrf(hiddenDir);
    console.log("[build:static] Restored src/app/api from .api-routes-hidden");
  }
}

if (buildFailed) {
  process.exit(1);
}